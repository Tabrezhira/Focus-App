// The notifications of a running lock.
package expo.modules.focuslock

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent

class LockNotifications(private val context: Context) {
  private val manager = context.getSystemService(NotificationManager::class.java)

  // The permission the visible warning is about. Starts unknown, because an old warning may still be there.
  private var warnedAbout: String? = "unknown"

  /** Always visible during a lock. Android needs it to keep the service running. */
  fun running(untilText: String): Notification {
    manager.createNotificationChannel(
      NotificationChannel("lock", "Running lock", NotificationManager.IMPORTANCE_LOW),
    )
    return builder("lock", "Phone locked", "Until $untilText")
      .setContentIntent(context.packageManager.getLaunchIntentForPackage(context.packageName)?.let(::open))
      .setOngoing(true)
      .build()
  }

  /** Asks the user to turn a permission back on. Tapping it opens the right phone setting. */
  fun warn(permission: String) {
    if (warnedAbout == permission) return
    manager.createNotificationChannel(
      NotificationChannel("warning", "Lock warnings", NotificationManager.IMPORTANCE_HIGH),
    )
    val name = if (permission == Permissions.USAGE) "Usage access" else "Display over other apps"
    val warning = builder("warning", "Turn on $name", "Your session ends in 1 minute without it.")
      .setContentIntent(open(Permissions(context).settingsIntent(permission)))
      .build()
    manager.notify(WARNING, warning)
    warnedAbout = permission
  }

  fun hideWarning() {
    if (warnedAbout == null) return
    manager.cancel(WARNING)
    warnedAbout = null
  }

  private fun builder(channel: String, title: String, text: String) = Notification.Builder(context, channel)
    .setSmallIcon(android.R.drawable.ic_lock_lock)
    .setContentTitle(title)
    .setContentText(text)

  private fun open(intent: Intent): PendingIntent =
    PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)

  companion object {
    const val RUNNING = 1
    private const val WARNING = 2
  }
}
