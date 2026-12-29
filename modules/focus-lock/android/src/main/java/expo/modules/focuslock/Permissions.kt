// The four phone settings a lock depends on.
package expo.modules.focuslock

import android.app.AppOpsManager
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.PowerManager
import android.os.Process
import android.provider.Settings

class Permissions(private val context: Context) {
  /** Which settings are on. */
  fun status(): Map<String, Boolean> = mapOf(
    "usageAccess" to hasUsageAccess(),
    "displayOverApps" to Settings.canDrawOverlays(context),
    "notifications" to context.getSystemService(NotificationManager::class.java).areNotificationsEnabled(),
    "unrestrictedBattery" to
      context.getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(context.packageName),
  )

  /** Opens the phone setting for one of the names in [status]. */
  fun openSettings(name: String) {
    val thisApp = Uri.parse("package:${context.packageName}")
    val intent = when (name) {
      "usageAccess" -> Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
      "displayOverApps" -> Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, thisApp)
      "notifications" -> Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
        .putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
      "unrestrictedBattery" -> Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, thisApp)
      else -> throw IllegalArgumentException("Unknown permission: $name")
    }
    context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
  }

  private fun hasUsageAccess(): Boolean {
    val ops = context.getSystemService(AppOpsManager::class.java)
    val mode = ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.packageName)
    return mode == AppOpsManager.MODE_ALLOWED
  }
}
