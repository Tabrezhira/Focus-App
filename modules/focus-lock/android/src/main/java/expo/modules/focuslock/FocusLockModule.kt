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

    Function("getPermissions") { Permissions(context).status() }

    Function("openPermissionSettings") { name: String -> Permissions(context).openSettings(name) }

    Function("startLock") { minutes: Int, allowed: List<String> ->
      if (minutes !in 1..MAX_MINUTES) throw CodedException("A lock must last 1 to $MAX_MINUTES minutes")
      if (allowed.size > MAX_ALLOWED) throw CodedException("At most $MAX_ALLOWED apps can be allowed")
      val store = LockStore(context)
      if (store.remainingMs() > 0) throw CodedException("A lock is already running")
      store.create(minutes * 60_000L, allowed.toSet())
      LockService.start(context)
    }

    Function("getStatus") {
      val store = LockStore(context)
      val remaining = store.remainingMs()
      mapOf(
        "isActive" to (remaining > 0),
        "remainingMs" to remaining,
        "blocksShown" to store.blocksShown,
        "serviceStarts" to store.serviceStarts,
        "longestGapMs" to store.longestGapMs,
      )
    }

    // The daily version has no way to cancel, so this is refused there.
    Function("endTestLock") {
      if (!context.packageName.endsWith(".test")) throw CodedException("Only the test version can end a lock")
      LockStore(context).clear()
    }
  }

  private companion object {
    const val MAX_MINUTES = 24 * 60
    const val MAX_ALLOWED = 4
  }
}
