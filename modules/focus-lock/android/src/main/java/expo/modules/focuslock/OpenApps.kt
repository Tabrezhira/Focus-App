// Finds which app is on screen and which apps must always stay open.
package expo.modules.focuslock

import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.provider.Settings
import android.telecom.TelecomManager

class OpenApps(private val context: Context) {
  private var current: String? = null
  private var firstCheck = true

  /** Package name of the app on screen, or null if it isn't known yet. */
  fun current(): String? {
    val now = System.currentTimeMillis()
    // Later checks look back a few seconds, because Android can report events a little late.
    val from = now - if (firstCheck) 60 * 60_000L else 10_000L
    firstCheck = false
    val events = context.getSystemService(UsageStatsManager::class.java).queryEvents(from, now) ?: return current
    val event = UsageEvents.Event()
    while (events.getNextEvent(event)) {
      if (event.eventType == UsageEvents.Event.ACTIVITY_RESUMED) current = event.packageName
    }
    return current
  }

  /** Home screen, calls, emergency, keyboard, phone Settings and system dialogs. Never blocked. */
  fun alwaysOpen(): Set<String> {
    val telecom = context.getSystemService(TelecomManager::class.java)
    val keyboard = Settings.Secure.getString(context.contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD)
    return buildSet {
      add(context.packageName)
      addAll(SYSTEM_APPS)
      addAll(appsFor(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)))
      telecom?.defaultDialerPackage?.let(::add)
      telecom?.systemDialerPackage?.let(::add)
      keyboard?.substringBefore('/')?.let(::add)
    }
  }

  private fun appsFor(intent: Intent): List<String> =
    context.packageManager.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY)
      .map { it.activityInfo.packageName }

  private companion object {
    // Listed by name. Asking Android for every "settings" app would also let Secure Folder through.
    val SYSTEM_APPS = listOf(
      "android",
      "com.android.systemui",
      "com.android.settings",
      "com.android.phone",
      "com.android.server.telecom",
      "com.android.server.telecomui",
      "com.android.emergency",
      "com.samsung.android.emergency",
      "com.android.incallui",
      "com.samsung.android.incallui",
      "com.android.permissioncontroller",
      "com.google.android.permissioncontroller",
      "com.android.packageinstaller",
      "com.google.android.packageinstaller",
    )
  }
}
