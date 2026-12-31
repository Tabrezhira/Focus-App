// Continues a lock and sets the next routine after a restart, an update or a change of the clock.
package expo.modules.focuslock

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class RestartReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action !in EXPECTED) return
    if (intent.action in CLOCK_CHANGES) LockService.clockChanged()
    LockKeeper.resume(context)
  }

  private companion object {
    val CLOCK_CHANGES = setOf(Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED)

    // The first one arrives before the first unlock, the second up to a minute after it.
    val EXPECTED = CLOCK_CHANGES + setOf(
      Intent.ACTION_LOCKED_BOOT_COMPLETED,
      Intent.ACTION_BOOT_COMPLETED,
      Intent.ACTION_MY_PACKAGE_REPLACED,
    )
  }
}
