// Saves the running lock and endings, so they survive the app closing or the phone restarting.
package expo.modules.focuslock

import android.content.Context
import android.content.SharedPreferences
import android.os.SystemClock
import android.provider.Settings

class LockStore(private val context: Context) {
  // This storage can be read before the first unlock, so a lock can continue as soon as the phone starts.
  private val prefs: SharedPreferences =
    context.createDeviceProtectedStorageContext().getSharedPreferences("focus_lock", Context.MODE_PRIVATE)

  /** The saved lock, or null if none is running. */
  fun load(): LockState? {
    val id = prefs.getString("id", null) ?: return null
    return LockState(
      id = id,
      durationMs = prefs.getLong("durationMs", 0),
      startElapsed = prefs.getLong("startElapsed", 0),
      endElapsed = prefs.getLong("endElapsed", 0),
      endWall = prefs.getLong("endWall", 0),
      bootCount = prefs.getInt("bootCount", 0),
      allowed = prefs.getStringSet("allowed", emptySet()).orEmpty().toSet(),
    )
  }

  /** Starts a new lock that ends after [durationMs]. Returns false if one is already saved. */
  fun create(id: String, durationMs: Long, allowed: Set<String>): Boolean = synchronized(LockStore::class.java) {
    if (load() != null) return false
    prefs.edit().remove("blocksShown").remove("serviceStarts").remove("longestGapMs").remove("focusedMs").apply()
    val now = SystemClock.elapsedRealtime()
    save(
      LockState(id, durationMs, now, now + durationMs, System.currentTimeMillis() + durationMs, bootCount(), allowed),
    )
    true
  }

  /**
   * Ends lock [id] and keeps how it ended, in one write. Returns false if that lock is no longer running,
   * so a parachute can't be used on a lock that has just ended by itself.
   */
  fun end(id: String, reason: EndReason, focusedMs: Long? = null): Boolean = synchronized(LockStore::class.java) {
    val lock = load()?.takeIf { it.id == id } ?: return false
    val ending = Ending(id, reason, focusedMs ?: LockRules.focusedMs(lock, remainingMs()), System.currentTimeMillis())
    prefs.edit()
      .remove("id")
      .putStringSet("endings", endingTexts() + ending.toText())
      .commit()
  }

  /** Ends lock [id] early. Returns false if its time was already up, which counts as completed. */
  fun endWithParachute(id: String): Boolean = synchronized(LockStore::class.java) {
    val reason = LockRules.reasonForParachute(remainingMs())
    end(id, reason) && reason == EndReason.PARACHUTE
  }

  /** Endings the app has not saved in the database yet. */
  fun endings(): List<Ending> = endingTexts().mapNotNull(Ending::fromText).sortedBy { it.endedAt }

  /** Forgets an ending once the app has saved it. */
  fun clearEnding(id: String) {
    synchronized(LockStore::class.java) {
      val others = endingTexts().filterNot { Ending.fromText(it)?.id == id }.toSet()
      prefs.edit().putStringSet("endings", others).commit()
    }
  }

  /** Time left in the saved lock, 0 if none. */
  fun remainingMs(): Long = load()?.let {
    LockRules.remainingMs(it, SystemClock.elapsedRealtime(), System.currentTimeMillis(), bootCount())
  } ?: 0

  /** Switches the saved lock to the current internal timer if the phone was restarted. */
  fun reanchorAfterRestart() {
    synchronized(LockStore::class.java) {
      val lock = load() ?: return
      val now = SystemClock.elapsedRealtime()
      if (LockRules.isSameBoot(lock, now, bootCount())) return
      save(LockRules.reanchor(lock, now, System.currentTimeMillis(), bootCount()))
    }
  }

  /** Time focused at the last check. Used after a force stop, when the real end is not known exactly. */
  var lastFocusedMs: Long
    get() = prefs.getLong("focusedMs", 0)
    set(value) = prefs.edit().putLong("focusedMs", value).apply()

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

  // Written straight away, because the phone may be switched off at any moment.
  private fun save(lock: LockState) {
    prefs.edit()
      .putString("id", lock.id)
      .putLong("durationMs", lock.durationMs)
      .putLong("startElapsed", lock.startElapsed)
      .putLong("endElapsed", lock.endElapsed)
      .putLong("endWall", lock.endWall)
      .putInt("bootCount", lock.bootCount)
      .putStringSet("allowed", lock.allowed)
      .commit()
  }

  private fun endingTexts(): Set<String> = prefs.getStringSet("endings", emptySet()).orEmpty().toSet()

  private fun bootCount(): Int = Settings.Global.getInt(context.contentResolver, Settings.Global.BOOT_COUNT, 0)
}
