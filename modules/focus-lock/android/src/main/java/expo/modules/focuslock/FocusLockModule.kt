// The functions the app's screens can call, through src/lib/api.
package expo.modules.focuslock

import android.content.Context
import android.util.Log
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.time.DayOfWeek
import java.time.LocalTime

/** A routine as the app sends it. [days] are weekdays as numbers, 1 is Monday. */
class RoutineRecord : Record {
  @Field val id: String = ""
  @Field val name: String = ""
  @Field val days: List<Int> = emptyList()
  @Field val start: String = ""
  @Field val end: String = ""
  @Field val since: Long = 0

  fun toRoutine() =
    Routine(id, name, days.map(DayOfWeek::of).toSet(), LocalTime.parse(start), LocalTime.parse(end), since)
}

class FocusLockModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val timeWindow = TimeWindow()

  override fun definition() = ModuleDefinition {
    Name("FocusLock")

    // The routines that are switched on. Called after every change and when the app opens.
    Function("setRoutines") { routines: List<RoutineRecord> ->
      val store = LockStore(context)
      val changed = routines.map { it.toRoutine() }
      // A message about a routine that was changed or switched off is no longer true.
      (store.routines - changed.toSet()).forEach { LockNotifications(context).hideRoutine(it.id) }
      store.routines = changed
      RoutineKeeper.packed(context, store) // Keeps a copy for a start right after a restart.
      RoutineKeeper.check(context)
    }

    // The switch in Settings. Called after a change and when the app opens.
    Function("setMessageSound") { on: Boolean -> LockStore(context).messageSound = on }

    Function("setFloatingTimer") { on: Boolean -> LockStore(context).floatingTimer = on }

    Function("getStarts") {
      LockStore(context).starts().map {
        mapOf(
          "id" to it.id,
          "routineId" to it.routineId,
          "startedAt" to it.startedAt,
          "durationMs" to it.durationMs,
          "suitcaseCount" to it.suitcaseCount,
          "localDate" to it.date.toString(),
          "bag" to it.bag,
        )
      }
    }

    Function("clearStart") { id: String -> LockStore(context).clearStart(id) }

    // Gives the chosen time as 09:00, or null if the window was closed.
    AsyncFunction("pickTime") { title: String, time: String, promise: Promise ->
      timeWindow.show(appContext.throwingActivity, title, LocalTime.parse(time)) { promise.resolve(it?.toString()) }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("closeTimeWindow") { timeWindow.close() }.runOnQueue(Queues.MAIN)

    // Called when the app opens, the first chance to notice a force stop.
    Function("resumeLock") { LockKeeper.resume(context) }

    Function("getPermissions") { Permissions(context).status() }

    Function("openPermissionSettings") { name: String -> context.startActivity(Permissions(context).settingsIntent(name)) }

    Function("startLock") { id: String, minutes: Int ->
      if (minutes !in 1..MAX_MINUTES) throw CodedException("A lock must last 1 to $MAX_MINUTES minutes")
      begin(id, LockStore(context).create(id, minutes * 60_000L, InstalledApps(context).chosenBag().toSet()))
    }

    Function("startPomodoro") { id: String, focusMinutes: Int, breakMinutes: Int, cycles: Int ->
      if (focusMinutes !in 5..60 || breakMinutes !in 1..30 || cycles !in 2..8) {
        throw CodedException("A Pomodoro can't have these times")
      }
      val allowed = InstalledApps(context).chosenBag().toSet()
      begin(id, LockStore(context).createPomodoro(id, focusMinutes * 60_000L, breakMinutes * 60_000L, cycles, allowed))
    }

    Function("getStatus") {
      val store = LockStore(context)
      val lock = store.load()
      mapOf(
        "id" to lock?.id,
        "remainingMs" to (lock?.let(store::remainingMs) ?: 0),
        "part" to lock?.let(store::part)?.let {
          mapOf("isBreak" to it.isBreak, "cycle" to it.cycle, "remainingMs" to it.leftMs)
        },
        "addedMinutes" to (lock?.timesLonger ?: 0) * LockRules.MINUTES_LONGER,
      )
    }

    // Makes the lock 15 minutes longer. False if it had already ended.
    Function("extendLock") { id: String ->
      val isLonger = LockStore(context).makeLonger(id)
      if (isLonger) {
        try {
          LockService.start(context) // Shows the new end in the notification.
        } catch (e: RuntimeException) {
          Log.w("FocusLock", "The notification still shows the old end", e)
        }
      }
      isLonger
    }

    // True if the lock really ended because of the parachute.
    Function("endWithParachute") { id: String -> LockStore(context).endWithParachute(id) }

    Function("getEndings") {
      LockStore(context).endings().map {
        mapOf(
          "id" to it.id,
          "reason" to it.reason.name.lowercase(),
          "focusedMs" to it.focusedMs,
          "endedAt" to it.endedAt,
          "addedMinutes" to it.timesLonger * LockRules.MINUTES_LONGER,
        )
      }
    }

    Function("clearEnding") { id: String ->
      LockStore(context).clearEnding(id)
      LockNotifications(context).hideCompleted()
    }

    AsyncFunction("listApps") {
      InstalledApps(context).choices().map { (id, name) -> mapOf("id" to id, "name" to name) }
    }

    AsyncFunction("getAppIcon") { app: String -> InstalledApps(context).icon(app) }

    Function("getBags") {
      val apps = InstalledApps(context)
      mapOf("chosen" to LockStore(context).chosenBag, "bags" to (1..BagRules.BAGS).map(apps::bag))
    }

    Function("saveBag") { bag: Int, apps: List<String> ->
      InstalledApps(context).saveBag(bag, apps)?.let { throw CodedException(it) }
    }

    Function("chooseBag") { bag: Int -> InstalledApps(context).chooseBag(bag)?.let { throw CodedException(it) } }

    Function("openApp") { app: String -> InstalledApps(context).open(app) }

    Function("openPhone") { InstalledApps(context).openPhone() }

    // The daily version has no way to cancel, so this is refused there.
    Function("endTestLock") {
      if (!LockRules.canCancel(context.packageName)) throw CodedException("Only the test version can end a lock")
      val store = LockStore(context)
      store.load()?.let { store.end(it.id, EndReason.INTERRUPTED) }
    }
  }

  /** Starts the service for a lock that was just saved. */
  private fun begin(id: String, isSaved: Boolean) {
    if (!isSaved) throw CodedException("A lock is already running")
    try {
      LockService.start(context)
    } catch (e: RuntimeException) {
      LockStore(context).cancelStart(id)
      throw CodedException("The lock could not start", e)
    }
  }

  private companion object {
    const val MAX_MINUTES = 24 * 60
  }
}
