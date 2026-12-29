// Continues a lock after the phone restarts or the app is updated.
package expo.modules.focuslock

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class RestartReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val expected = intent.action == Intent.ACTION_BOOT_COMPLETED || intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
    if (expected && LockStore(context).load() != null) LockService.start(context)
  }
}
