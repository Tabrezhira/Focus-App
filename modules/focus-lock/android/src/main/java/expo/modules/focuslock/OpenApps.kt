// Finds which app is on screen and which apps must always stay open.
package expo.modules.focuslock

import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.provider.AlarmClock
import android.provider.Settings
import android.telecom.TelecomManager

class OpenApps(private val context: Context) {
  private val screen = ScreenApps()
  private var lastRead: Long? = null

  /** Reads what changed since the last check and returns the apps on screen. */
  fun read(): ScreenApps {
    val now = System.currentTimeMillis()
    val events = context.getSystemService(UsageStatsManager::class.java)
      .queryEvents(ScreenApps.readFrom(lastRead, now), now) ?: return screen
    lastRead = now
    val event = UsageEvents.Event()
    while (events.getNextEvent(event)) {
      if (event.eventType == UsageEvents.Event.DEVICE_SHUTDOWN || event.eventType == UsageEvents.Event.DEVICE_STARTUP) {
        screen.clear()
        continue
      }
      val app = event.packageName ?: continue
      val page = event.className ?: continue
      when (event.eventType) {
        UsageEvents.Event.ACTIVITY_RESUMED -> screen.shown(app, page)
        // An app that is killed sends only "stopped", so "paused" alone is not enough.
        UsageEvents.Event.ACTIVITY_PAUSED,
        UsageEvents.Event.ACTIVITY_STOPPED,
        ACTIVITY_DESTROYED -> screen.hidden(app, page)
      }
    }
    return screen
  }

  /** Home screen, calls, emergency, Clock, keyboard, phone Settings and system dialogs. Never blocked. */
  fun alwaysOpen(): Set<String> {
    val keyboard = Settings.Secure.getString(context.contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD)
    return buildSet {
      add(context.packageName)
      addAll(SYSTEM_APPS)
      addAll(appsFor(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)))
      addAll(calls())
      addAll(clocks())
      keyboard?.substringBefore('/')?.let(::add)
    }
  }

  /** Phone and emergency apps. Never covered, even in split screen. */
  fun calls(): Set<String> {
    val telecom = context.getSystemService(TelecomManager::class.java)
    return CALL_APPS + setOfNotNull(telecom?.defaultDialerPackage, telecom?.systemDialerPackage)
  }

  /** Where the floating timer could cover a button, or make Android refuse a tap. Focus App shows the time itself. */
  fun withoutTimer(): Set<String> = calls() + SETTINGS_APPS + context.packageName

  /** The phone's own Clock app, so a ringing alarm can be stopped. Downloaded alarm apps must be packed. */
  private fun clocks(): List<String> =
    context.packageManager.queryIntentActivities(Intent(AlarmClock.ACTION_SHOW_ALARMS), PackageManager.MATCH_DEFAULT_ONLY)
      .map { it.activityInfo.applicationInfo }
      .filter { LockRules.isPhoneClock(it.packageName, isBuiltIn = it.flags and ApplicationInfo.FLAG_SYSTEM != 0) }
      .map { it.packageName }

  private fun appsFor(intent: Intent): List<String> =
    context.packageManager.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY)
      .map { it.activityInfo.packageName }

  private companion object {
    // Android sends this when an app is closed or crashes, but has no public name for it.
    const val ACTIVITY_DESTROYED = 24

    val CALL_APPS = setOf(
      "com.android.phone",
      "com.android.server.telecom",
      "com.android.server.telecomui",
      "com.android.emergency",
      "com.samsung.android.emergency",
      "com.android.incallui",
      "com.samsung.android.incallui",
    )

    // Listed by name. Asking Android for every "settings" app would also let Secure Folder through.
    val SETTINGS_APPS = listOf(
      "com.android.settings",
      "com.android.settings.intelligence",
      "com.android.permissioncontroller",
      "com.google.android.permissioncontroller",
      "com.android.packageinstaller",
      "com.google.android.packageinstaller",
    )
    val SYSTEM_APPS = SETTINGS_APPS + listOf("android", "com.android.systemui")
  }
}
