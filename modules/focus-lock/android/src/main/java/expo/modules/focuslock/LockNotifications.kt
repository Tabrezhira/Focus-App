// The notifications of a running lock and of routines.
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
    val warning = builder("warning", "Turn on ${nameOf(permission)}", "Your session ends in 1 minute without it.")
      .setContentIntent(open(Permissions(context).settingsIntent(permission)))
      .build()
    manager.notify(WARNING, warning)
    warnedAbout = permission
  }

  /** Says that a routine starts soon. */
  fun announce(routine: String, time: String) {
    manager.createNotificationChannel(
      NotificationChannel("routine", "Routine reminders", NotificationManager.IMPORTANCE_DEFAULT),
    )
    manager.notify(ROUTINE, builder("routine", "$routine starts at $time", "Your phone locks by itself.").setAutoCancel(true).build())
  }

  /** Says that a routine could not start. Tapping it opens the right phone setting. */
  fun showMissing(routine: String, permission: String) {
    manager.createNotificationChannel(
      NotificationChannel("warning", "Lock warnings", NotificationManager.IMPORTANCE_HIGH),
    )
    val message = builder("warning", "$routine didn't start", "Turn on ${nameOf(permission)}, then open Focus App.")
      .setContentIntent(open(Permissions(context).settingsIntent(permission)))
      .setAutoCancel(true)
      .build()
    manager.notify(ROUTINE, message)
  }

  /** Removes the message about a routine, once it has started. */
  fun hideRoutine() = manager.cancel(ROUTINE)

  fun hideWarning() {
    if (warnedAbout == null) return
    manager.cancel(WARNING)
    warnedAbout = null
  }

  /** Says that the timer ended. Tapping it opens the app, which shows the result. */
  fun showCompleted() {
    manager.createNotificationChannel(
      NotificationChannel("completed", "Session complete", NotificationManager.IMPORTANCE_DEFAULT),
    )
    val message = builder("completed", "Session complete", "Your phone is open again.")
      .setContentIntent(context.packageManager.getLaunchIntentForPackage(context.packageName)?.let(::open))
      .setAutoCancel(true)
      .build()
    manager.notify(COMPLETED, message)
  }

  /** Removes the message, once the app has shown the result. */
  fun hideCompleted() = manager.cancel(COMPLETED)

  private fun nameOf(permission: String): String =
    if (permission == Permissions.USAGE) "Usage access" else "Display over other apps"

  private fun builder(channel: String, title: String, text: String) = Notification.Builder(context, channel)
    .setSmallIcon(android.R.drawable.ic_lock_lock)
    .setContentTitle(title)
    .setContentText(text)

  private fun open(intent: Intent): PendingIntent =
    PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)

  companion object {
    const val RUNNING = 1
    private const val WARNING = 2
    private const val COMPLETED = 3
    private const val ROUTINE = 4
  }
}
