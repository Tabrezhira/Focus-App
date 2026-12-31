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
  fun running(untilText: String, isBreak: Boolean): Notification {
    manager.createNotificationChannel(
      NotificationChannel("lock", "Running lock", NotificationManager.IMPORTANCE_LOW),
    )
    val (title, text) = if (isBreak) "Break" to "Your phone locks at $untilText" else "Phone locked" to "Until $untilText"
    return builder("lock", title, text)
      .setContentIntent(openApp())
      .setOngoing(true)
      .build()
  }

  /** Asks the user to turn a permission back on. Tapping it opens the right phone setting. */
  fun warn(permission: String, isBreak: Boolean) {
    val about = "$permission $isBreak"
    if (warnedAbout == about) return
    manager.createNotificationChannel(
      NotificationChannel("warning", "Lock warnings", NotificationManager.IMPORTANCE_HIGH),
    )
    val text = if (isBreak) "Your phone can't lock again without it." else "Your session ends in 1 minute without it."
    val warning = builder("warning", "Turn on ${nameOf(permission)}", text)
      .setContentIntent(open(Permissions(context).settingsIntent(permission)))
      .build()
    manager.notify(WARNING, warning)
    warnedAbout = about
  }

  /** Says that a break started or is almost over. It goes away when the phone locks at [time], in [leftMs]. */
  fun showBreak(message: BreakMessage, time: String, leftMs: Long, withSound: Boolean) {
    // Android can't change the sound of a channel later, so there are two.
    val channel = if (withSound) "break" else "break_silent"
    val importance = if (withSound) NotificationManager.IMPORTANCE_DEFAULT else NotificationManager.IMPORTANCE_LOW
    manager.createNotificationChannel(
      NotificationChannel(channel, if (withSound) "Pomodoro breaks" else "Pomodoro breaks, silent", importance),
    )
    val shown = when (message) {
      BreakMessage.STARTED -> builder(channel, "Break", "Your phone is open until $time.")
      BreakMessage.ENDS_SOON -> builder(channel, "Your phone locks at $time", "Your break is almost over.")
    }
    // Removed first, because Android may keep quiet about a message that only changes.
    manager.cancel(BREAK)
    manager.notify(BREAK, shown.setContentIntent(openApp()).setAutoCancel(true).setTimeoutAfter(leftMs.coerceAtLeast(1)).build())
  }

  fun hideBreak() = manager.cancel(BREAK)

  /** Says that a routine starts soon. */
  fun announce(turn: Turn, time: String) {
    manager.createNotificationChannel(
      NotificationChannel("routine", "Routine reminders", NotificationManager.IMPORTANCE_DEFAULT),
    )
    show(turn, until = turn.start, builder("routine", "${turn.routine.name} starts at $time", "Your phone locks by itself.").setContentIntent(openApp()))
  }

  /** Says that a routine could not start. Tapping it opens the right phone setting. */
  fun showMissing(turn: Turn, permission: String) = showNotStarted(
    turn,
    "Turn on ${nameOf(permission)}, then open Focus App.",
    open(Permissions(context).settingsIntent(permission)),
  )

  /** Says that Android didn't let a routine start. Opening the app starts the rest. */
  fun showFailed(turn: Turn) = showNotStarted(turn, "Open Focus App to start it.", openApp())

  private fun showNotStarted(turn: Turn, text: String, onTap: PendingIntent?) {
    manager.createNotificationChannel(
      NotificationChannel("warning", "Lock warnings", NotificationManager.IMPORTANCE_HIGH),
    )
    show(turn, until = turn.end, builder("warning", "${turn.routine.name} didn't start", text).setContentIntent(onTap))
  }

  /** Shows one message for each routine. It goes away by itself at [until], when it is no longer true. */
  private fun show(turn: Turn, until: Long, message: Notification.Builder) {
    val time = (until - System.currentTimeMillis()).coerceAtLeast(1)
    manager.notify(turn.routine.id, ROUTINE, message.setAutoCancel(true).setTimeoutAfter(time).build())
  }

  /** Removes the message about a routine, because it has started or was changed. */
  fun hideRoutine(id: String) = manager.cancel(id, ROUTINE)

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
      .setContentIntent(openApp())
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

  private fun openApp(): PendingIntent? =
    context.packageManager.getLaunchIntentForPackage(context.packageName)?.let(::open)

  private fun open(intent: Intent): PendingIntent =
    PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)

  companion object {
    const val RUNNING = 1
    private const val WARNING = 2
    private const val COMPLETED = 3
    private const val ROUTINE = 4
    private const val BREAK = 5
  }
}
