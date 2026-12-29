// Continues a lock after the phone restarts or the app is updated.
package expo.modules.focuslock

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class RestartReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action in EXPECTED) LockKeeper.resume(context)
  }

  private companion object {
    // The first one arrives before the first unlock, the second up to a minute after it.
    val EXPECTED = setOf(
      Intent.ACTION_LOCKED_BOOT_COMPLETED,
      Intent.ACTION_BOOT_COMPLETED,
      Intent.ACTION_MY_PACKAGE_REPLACED,
    )
  }
}
