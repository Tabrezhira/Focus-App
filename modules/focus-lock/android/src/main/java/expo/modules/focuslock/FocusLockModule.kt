// The functions the app's screens can call, through src/lib/api.
package expo.modules.focuslock

import android.content.Context
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FocusLockModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("FocusLock")

    // Called when the app opens, the first chance to notice a force stop.
    Function("resumeLock") { LockKeeper.resume(context) }

    Function("getPermissions") { Permissions(context).status() }

    Function("openPermissionSettings") { name: String -> context.startActivity(Permissions(context).settingsIntent(name)) }

    Function("startLock") { id: String, minutes: Int ->
      if (minutes !in 1..MAX_MINUTES) throw CodedException("A lock must last 1 to $MAX_MINUTES minutes")
      if (!LockStore(context).create(id, minutes * 60_000L, InstalledApps(context).suitcase().toSet())) {
        throw CodedException("A lock is already running")
      }
      LockService.start(context)
    }

    Function("getStatus") {
      val store = LockStore(context)
      val remaining = store.remainingMs()
      mapOf(
        "id" to store.load()?.id,
        "remainingMs" to remaining,
        "blocksShown" to store.blocksShown,
        "serviceStarts" to store.serviceStarts,
        "longestGapMs" to store.longestGapMs,
      )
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
      if (!context.packageName.endsWith(".test")) throw CodedException("Only the test version can end a lock")
      val store = LockStore(context)
      store.load()?.let { store.end(it.id, EndReason.INTERRUPTED) }
    }
  }

  private companion object {
    const val MAX_MINUTES = 24 * 60
  }
}
