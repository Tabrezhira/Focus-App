// Wakes the app for the next routine, also in deep sleep.
package expo.modules.focuslock

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class RoutineAlarm : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) = LockKeeper.resume(context)

  companion object {
    /** Sets the one alarm to [time], or removes it if there is none. */
    fun set(context: Context, time: Long?) {
      val alarms = context.getSystemService(AlarmManager::class.java)
      val action = PendingIntent.getBroadcast(
        context,
        0,
        Intent(context, RoutineAlarm::class.java),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
      )
      if (time == null) return alarms.cancel(action)
      try {
        alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, time, action)
      } catch (e: SecurityException) {
        // Unrestricted battery is off. Late is better than never, and Allow access asks for it again.
        Log.w("FocusLock", "Exact alarms are not allowed", e)
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, time, action)
      }
    }
  }
}
