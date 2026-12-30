// The functions the app's screens can call, through src/lib/api.
package expo.modules.focuslock

import android.content.Context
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
      RoutineKeeper.suitcase(context, store) // Keeps a copy for a start right after a restart.
      RoutineKeeper.check(context)
    }

    // The switch in Settings. Called after a change and when the app opens.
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
      if (!LockStore(context).create(id, minutes * 60_000L, InstalledApps(context).suitcase().toSet())) {
        throw CodedException("A lock is already running")
      }
      try {
        LockService.start(context)
      } catch (e: RuntimeException) {
        LockStore(context).cancelStart(id)
        throw CodedException("The lock could not start", e)
      }
    }

    Function("getStatus") {
      val store = LockStore(context)
      mapOf("id" to store.load()?.id, "remainingMs" to store.remainingMs())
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

    Function("getSuitcase") { InstalledApps(context).suitcase() }

    Function("saveSuitcase") { apps: List<String> ->
      InstalledApps(context).saveSuitcase(apps, isLocked = LockStore(context).load() != null)
        ?.let { throw CodedException(it) }
    }

    Function("openApp") { app: String -> InstalledApps(context).open(app) }

    Function("openPhone") { InstalledApps(context).openPhone() }

    // The daily version has no way to cancel, so this is refused there.
    Function("endTestLock") {
      if (!LockRules.canCancel(context.packageName)) throw CodedException("Only the test version can end a lock")
      val store = LockStore(context)
      store.load()?.let { store.end(it.id, EndReason.INTERRUPTED) }
    }
  }

  private companion object {
    const val MAX_MINUTES = 24 * 60
  }
}
