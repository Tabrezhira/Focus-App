// Starts and announces routines. Runs at each alarm, after a restart, when a lock ends and when the app opens.
package expo.modules.focuslock

import android.content.Context
import android.os.UserManager
import android.util.Log
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.UUID

object RoutineKeeper {
  /** Does what is due now and sets the next alarm. Returns true if it started a lock. Safe to call at any time. */
  fun check(context: Context): Boolean = synchronized(LockStore::class.java) {
    val store = LockStore(context)
    val zone = ZoneId.systemDefault()
    val now = System.currentTimeMillis()
    val today = Instant.ofEpochMilli(now).atZone(zone).toLocalDate()
    store.forgetOldTurns(today)

    val missing = Permissions(context).missingForBlocking()
    val step = RoutineRules.step(store.routines, store.handledTurns, store.load() != null, missing == null, now, zone)
    val started = when (step) {
      Step.Nothing -> false
      is Step.Start -> start(context, store, step, now, today)
      is Step.Missing -> {
        showOnce(store, "missing:${step.turn.key}") {
          missing?.let { LockNotifications(context).showMissing(step.turn, it) }
        }
        false
      }
    }
    announce(context, store, now, zone)
    RoutineAlarm.set(context, RoutineRules.nextCheck(store.routines, store.handledTurns, now, zone))
    started
  }

  private fun start(context: Context, store: LockStore, step: Step.Start, now: Long, today: LocalDate): Boolean {
    val id = UUID.randomUUID().toString()
    val turn = step.turn
    val allowed = packed(context, store)
    // Today and not the turn's day, because a late start can be after midnight.
    val start = RoutineStart(id, turn.routine.id, now, step.durationMs, allowed.size, today, store.chosenBag)
    if (!store.create(id, step.durationMs, allowed, start, turn.key)) return false
    return try {
      LockService.start(context)
      LockNotifications(context).hideRoutine(turn.routine.id)
      true
    } catch (e: RuntimeException) {
      // Android refused, for example because Unrestricted battery is off. Opening the app tries again.
      Log.w("FocusLock", "A routine could not start", e)
      store.cancelStart(id, turn.key)
      showOnce(store, "failed:${turn.key}") { LockNotifications(context).showFailed(turn) }
      false
    }
  }

  private fun announce(context: Context, store: LockStore, now: Long, zone: ZoneId) {
    val turn = RoutineRules.toAnnounce(store.routines, store.shownMessages, now, zone) ?: return
    showOnce(store, turn.key) { LockNotifications(context).announce(turn, TIME.format(turn.routine.start)) }
  }

  private fun showOnce(store: LockStore, key: String, show: () -> Unit) {
    if (key in store.shownMessages) return
    store.addShownMessage(key)
    show()
  }

  /** The apps in the chosen bag. Before the first unlock after a restart, the ones that were in it before. */
  fun packed(context: Context, store: LockStore): Set<String> {
    if (context.getSystemService(UserManager::class.java).isUserUnlocked) {
      store.rememberBag(store.chosenBag, InstalledApps(context).chosenBag().toSet())
    }
    return store.lastPacked
  }

  // Always 24-hour, like the rest of the app.
  private val TIME: DateTimeFormatter = DateTimeFormatter.ofPattern("HH:mm")
}
