// Brings a saved lock back when its service isn't running: after a restart, an update or a force stop.
package expo.modules.focuslock

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build
import android.util.Log

object LockKeeper {
  /** Continues or ends the saved lock, then starts a routine that is due and sets the next alarm. */
  fun resume(context: Context) {
    val completed = resumeLock(context)
    // The timer ended while the phone was off. If the app is open, it shows the result and removes this.
    if (!RoutineKeeper.check(context) && completed) LockNotifications(context).showCompleted()
  }

  /** Returns true if the lock turned out to be completed. Does nothing if its service is running. */
  private fun resumeLock(context: Context): Boolean {
    val store = LockStore(context)
    val lock = store.load() ?: return false
    if (LockService.isRunning) return false
    val forceStopped = wasForceStopped(context, lock.id)
    val reason = LockRules.endingAfterStop(store.remainingMs(), forceStopped)
    if (reason == null) {
      try {
        LockService.start(context)
      } catch (e: RuntimeException) {
        // Android refused. The lock stays saved and continues when the app opens. The next routine's alarm must still be set.
        Log.w("FocusLock", "The lock could not continue yet", e)
      }
      return false
    }
    return store.end(lock.id, reason, if (forceStopped) store.lastFocusedMs else null) && reason == EndReason.COMPLETED
  }

  /** Marks this process as the one running lock [id], so Android's record of its end can be recognised later. */
  fun mark(context: Context, id: String?) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return
    context.getSystemService(ActivityManager::class.java).setProcessStateSummary(id?.toByteArray())
  }

  // Android 10 keeps no such record. There, the lock simply continues when the app is opened.
  private fun wasForceStopped(context: Context, id: String): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return false
    return context.getSystemService(ActivityManager::class.java)
      .getHistoricalProcessExitReasons(context.packageName, 0, 0)
      .any {
        it.reason == ApplicationExitInfo.REASON_USER_REQUESTED &&
          it.processStateSummary?.decodeToString() == id &&
          // Swiping the app away has the same reason, but must not end the lock.
          it.description?.contains("remove task") != true
      }
  }
}
