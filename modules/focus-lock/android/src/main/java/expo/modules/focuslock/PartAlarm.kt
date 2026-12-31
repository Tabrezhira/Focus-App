// Wakes the phone when a part of a Pomodoro ends, also in deep sleep, so messages come on time.
package expo.modules.focuslock

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import android.util.Log

class PartAlarm : BroadcastReceiver() {
  // Checks here and not in a new start of the service, because the phone may sleep again right after this.
  override fun onReceive(context: Context, intent: Intent) {
    if (!LockService.checkNow()) LockKeeper.resume(context)
  }

  companion object {
    /** Sets the one alarm to go off in [ms], or removes it. Uses the internal timer, so the clock doesn't matter. */
    fun set(context: Context, ms: Long?) {
      val alarms = context.getSystemService(AlarmManager::class.java)
      val action = PendingIntent.getBroadcast(
        context,
        0,
        Intent(context, PartAlarm::class.java),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
      )
      if (ms == null) return alarms.cancel(action)
      val time = SystemClock.elapsedRealtime() + ms
      try {
        alarms.setExactAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, time, action)
      } catch (e: SecurityException) {
        // Unrestricted battery is off. The lock itself doesn't need the alarm, only the messages can be late.
        Log.w("FocusLock", "Exact alarms are not allowed", e)
        alarms.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, time, action)
      }
    }
  }
}
