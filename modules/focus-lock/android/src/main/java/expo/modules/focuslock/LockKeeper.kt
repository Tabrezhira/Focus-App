// Brings a saved lock back when its service isn't running: after a restart, an update or a force stop.
package expo.modules.focuslock

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build

object LockKeeper {
  /** Continues or ends the saved lock. Does nothing if there is none, or if its service is running. */
  fun resume(context: Context) {
    val store = LockStore(context)
    val lock = store.load() ?: return
    if (LockService.isRunning) return
    val forceStopped = wasForceStopped(context, lock.id)
    when (val reason = LockRules.endingAfterStop(store.remainingMs(), forceStopped)) {
      null -> LockService.start(context)
      else -> {
        store.end(lock.id, reason, if (forceStopped) store.lastFocusedMs else null)
        // The timer ended while the phone was off. If the app is open, it shows the result and removes this.
        if (reason == EndReason.COMPLETED) LockNotifications(context).showCompleted()
      }
    }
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
