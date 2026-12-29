// Saves the running lock and test figures, so they survive the app closing or the phone restarting.
package expo.modules.focuslock

import android.content.Context
import android.os.SystemClock
import android.provider.Settings

class LockStore(private val context: Context) {
  private val prefs = context.getSharedPreferences("focus_lock", Context.MODE_PRIVATE)

  /** The saved lock, or null if none is running. */
  fun load(): LockState? {
    if (!prefs.contains("endElapsed")) return null
    return LockState(
      durationMs = prefs.getLong("durationMs", 0),
      endElapsed = prefs.getLong("endElapsed", 0),
      endWall = prefs.getLong("endWall", 0),
      bootCount = prefs.getInt("bootCount", 0),
      allowed = prefs.getStringSet("allowed", emptySet()).orEmpty().toSet(),
    )
  }

  /** Saves a lock straight away, because the phone may be switched off at any moment. */
  fun save(lock: LockState) {
    prefs.edit()
      .putLong("durationMs", lock.durationMs)
      .putLong("endElapsed", lock.endElapsed)
      .putLong("endWall", lock.endWall)
      .putInt("bootCount", lock.bootCount)
      .putStringSet("allowed", lock.allowed)
      .commit()
  }

  /** Ends the lock but keeps the figures. */
  fun clear() {
    prefs.edit().remove("endElapsed").commit()
  }

  /** Starts a new lock that ends after [durationMs]. */
  fun create(durationMs: Long, allowed: Set<String>) {
    prefs.edit().remove("blocksShown").remove("serviceStarts").remove("longestGapMs").commit()
    save(
      LockState(
        durationMs,
        SystemClock.elapsedRealtime() + durationMs,
        System.currentTimeMillis() + durationMs,
        bootCount(),
        allowed,
      ),
    )
  }

  /** Time left in the saved lock, 0 if none. */
  fun remainingMs(): Long = load()?.let {
    LockRules.remainingMs(it, SystemClock.elapsedRealtime(), System.currentTimeMillis(), bootCount())
  } ?: 0

  /** Switches the saved lock to the current internal timer if the phone was restarted. */
  fun reanchorAfterRestart() {
    val lock = load() ?: return
    if (lock.bootCount == bootCount()) return
    save(LockRules.reanchor(lock, SystemClock.elapsedRealtime(), System.currentTimeMillis(), bootCount()))
  }

  /** How many times a blocked app was covered. */
  val blocksShown get() = prefs.getInt("blocksShown", 0)

  /** How many times the service started. More than 1 means the phone stopped it or was restarted. */
  val serviceStarts get() = prefs.getInt("serviceStarts", 0)

  /** Longest time between two checks while the screen was on. Large gaps mean the phone held the service back. */
  val longestGapMs get() = prefs.getLong("longestGapMs", 0)

  fun countBlock() = prefs.edit().putInt("blocksShown", blocksShown + 1).apply()

  fun countServiceStart() = prefs.edit().putInt("serviceStarts", serviceStarts + 1).apply()

  fun recordGap(ms: Long) {
    if (ms > longestGapMs) prefs.edit().putLong("longestGapMs", ms).apply()
  }

  private fun bootCount(): Int = Settings.Global.getInt(context.contentResolver, Settings.Global.BOOT_COUNT, 0)
}
