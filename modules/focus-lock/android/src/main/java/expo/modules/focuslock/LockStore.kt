// Saves the running lock, endings and the routines that are switched on, so they survive the app closing or the phone restarting.
package expo.modules.focuslock

import android.content.Context
import android.content.SharedPreferences
import android.os.SystemClock
import android.provider.Settings
import java.time.LocalDate
import java.time.ZoneId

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
      timesLonger = prefs.getInt("timesLonger", 0),
      isFromRoutine = prefs.getBoolean("isFromRoutine", false),
      focusMs = prefs.getLong("focusPartMs", 0),
      breakMs = prefs.getLong("breakPartMs", 0),
    )
  }

  /**
   * Starts a new lock that ends after [durationMs]. Returns false if one is already saved.
   * A lock from a routine is saved together with its [start] and [turn], so it can't start twice or get lost.
   */
  fun create(id: String, durationMs: Long, allowed: Set<String>, start: RoutineStart? = null, turn: String? = null): Boolean =
    create(newLock(id, durationMs, allowed).copy(isFromRoutine = start != null), start, turn)

  /** Starts a Pomodoro. Returns false if a lock is already saved. */
  fun createPomodoro(id: String, focusMs: Long, breakMs: Long, cycles: Int, allowed: Set<String>): Boolean =
    create(newLock(id, PomodoroRules.lengthMs(focusMs, breakMs, cycles), allowed).copy(focusMs = focusMs, breakMs = breakMs))

  private fun newLock(id: String, durationMs: Long, allowed: Set<String>): LockState {
    val now = SystemClock.elapsedRealtime()
    return LockState(id, durationMs, now, now + durationMs, System.currentTimeMillis() + durationMs, bootCount(), allowed)
  }

  private fun create(lock: LockState, start: RoutineStart? = null, turn: String? = null): Boolean =
    synchronized(LockStore::class.java) {
      if (load() != null) return false
      val edit = prefs.edit().remove("focusedMs").put(lock)
      if (start != null) edit.putStringSet("starts", texts("starts") + start.toText())
      if (turn != null) edit.putStringSet("handled", texts("handled") + turn)
      edit.commit()
    }

  /** Makes lock [id] 15 minutes longer. Returns false if that isn't allowed, for example because it has just ended. */
  fun makeLonger(id: String): Boolean = synchronized(LockStore::class.java) {
    val lock = load()?.takeIf { it.id == id } ?: return false
    val longer = LockRules.longer(lock, SystemClock.elapsedRealtime(), System.currentTimeMillis(), bootCount())
    longer?.let(::save) != null
  }

  /**
   * Ends lock [id] and keeps how it ended, in one write. Returns false if that lock is no longer running,
   * so a parachute can't be used on a lock that has just ended by itself.
   */
  fun end(
    id: String,
    reason: EndReason,
    focusedMs: Long? = null,
    skippedTurns: Set<String> = emptySet(),
  ): Boolean = synchronized(LockStore::class.java) {
    val lock = load()?.takeIf { it.id == id } ?: return false
    val ending = Ending(id, reason, focusedMs ?: LockRules.focusedMs(lock, remainingMs()), System.currentTimeMillis(), lock.timesLonger)
    prefs.edit()
      .remove("id")
      .putStringSet("endings", texts("endings") + ending.toText())
      .putStringSet("handled", texts("handled") + skippedTurns)
      .commit()
  }

  /**
   * Ends lock [id] early. Returns false if its time was already up, which counts as completed.
   * A parachute opens the phone for the rest of every routine that is going on.
   */
  fun endWithParachute(id: String): Boolean = synchronized(LockStore::class.java) {
    val reason = LockRules.reasonForParachute(remainingMs())
    val skipped = if (reason == EndReason.PARACHUTE) {
      RoutineRules.current(routines, System.currentTimeMillis(), ZoneId.systemDefault()).map { it.key }.toSet()
    } else {
      emptySet()
    }
    end(id, reason, skippedTurns = skipped) && reason == EndReason.PARACHUTE
  }

  /** Routines that are switched on, sent by the app. */
  var routines: List<Routine>
    get() = texts("routines").mapNotNull(Routine::fromText)
    set(value) {
      prefs.edit().putStringSet("routines", value.map { it.toText() }.toSet()).commit()
    }

  /** The bag that a lock uses, 1 to 3. */
  val chosenBag: Int get() = prefs.getInt("bag", 1)

  /** The apps in the chosen bag as last seen. The real list can't be read before the first unlock after a restart. */
  val lastPacked: Set<String> get() = texts("suitcase")

  /** Remembers the chosen bag and its apps, in one write. */
  fun rememberBag(bag: Int, apps: Set<String>) {
    if (bag == chosenBag && apps == lastPacked) return
    prefs.edit().putInt("bag", bag).putStringSet("suitcase", apps).commit()
  }

  /** The floating timer's switch in Settings, sent by the app. */
  var floatingTimer: Boolean
    get() = prefs.getBoolean("floatingTimer", true)
    set(value) = prefs.edit().putBoolean("floatingTimer", value).apply()

  /** Where the floating timer is, across and down, each from 0 to 1. It starts at the top right. */
  var timerPlace: Pair<Float, Float>
    get() = prefs.getFloat("timerAcross", 1f) to prefs.getFloat("timerDown", 0f)
    set(value) = prefs.edit().putFloat("timerAcross", value.first).putFloat("timerDown", value.second).apply()

  /** False if messages about breaks must be silent. The same switch as for clicks in Settings, sent by the app. */
  var messageSound: Boolean
    get() = prefs.getBoolean("messageSound", true)
    set(value) = prefs.edit().putBoolean("messageSound", value).apply()

  /** The last message about a break, so a restart doesn't show it again. */
  var lastBreakMessage: String?
    get() = prefs.getString("breakMessage", null)
    set(value) = prefs.edit().putString("breakMessage", value).apply()

  /** Turns that started, or were skipped with a parachute. */
  val handledTurns: Set<String> get() = texts("handled")

  /** Messages about turns that were already shown. */
  val shownMessages: Set<String> get() = texts("shown")

  fun addShownMessage(key: String) {
    synchronized(LockStore::class.java) { prefs.edit().putStringSet("shown", texts("shown") + key).commit() }
  }

  /** Forgets turns that are too old to matter. */
  fun forgetOldTurns(today: LocalDate) {
    synchronized(LockStore::class.java) {
      for (name in listOf("handled", "shown")) {
        val recent = RoutineRules.recent(texts(name), today)
        if (recent != texts(name)) prefs.edit().putStringSet(name, recent).commit()
      }
    }
  }

  /** Locks that routines started and the app has not saved in the database yet. */
  fun starts(): List<RoutineStart> = texts("starts").mapNotNull(RoutineStart::fromText).sortedBy { it.startedAt }

  /** Forgets a start once the app has saved it. */
  fun clearStart(id: String) {
    synchronized(LockStore::class.java) { prefs.edit().putStringSet("starts", startsWithout(id)).commit() }
  }

  private fun startsWithout(id: String): Set<String> =
    texts("starts").filterNot { RoutineStart.fromText(it)?.id == id }.toSet()

  /** Endings the app has not saved in the database yet. */
  fun endings(): List<Ending> = texts("endings").mapNotNull(Ending::fromText).sortedBy { it.endedAt }

  /** Forgets an ending once the app has saved it. */
  fun clearEnding(id: String) {
    synchronized(LockStore::class.java) {
      val others = texts("endings").filterNot { Ending.fromText(it)?.id == id }.toSet()
      prefs.edit().putStringSet("endings", others).commit()
    }
  }

  /** Time left in the saved lock, 0 if none. */
  fun remainingMs(): Long = load()?.let(::remainingMs) ?: 0

  /** Time left in [lock], as it was when it was read. */
  fun remainingMs(lock: LockState): Long =
    LockRules.remainingMs(lock, SystemClock.elapsedRealtime(), System.currentTimeMillis(), bootCount())

  /** The part that [lock] is in now. */
  fun part(lock: LockState): Part = PomodoroRules.partAt(lock, remainingMs(lock))

  /** Time left in the part that is going on, 0 if there is no lock. */
  fun partRemainingMs(): Long = load()?.let(::part)?.leftMs ?: 0

  /** Switches the saved lock to the current internal timer if the phone was restarted. */
  fun reanchorAfterRestart() {
    synchronized(LockStore::class.java) {
      val lock = load() ?: return
      val now = SystemClock.elapsedRealtime()
      if (LockRules.isSameBoot(lock, now, bootCount())) return
      save(LockRules.reanchor(lock, now, System.currentTimeMillis(), bootCount()))
    }
  }

  /** Saves the new end time if the phone's clock was changed. */
  fun followClock() {
    synchronized(LockStore::class.java) {
      val lock = load() ?: return
      LockRules.followClock(lock, SystemClock.elapsedRealtime(), System.currentTimeMillis(), bootCount())?.let(::save)
    }
  }

  /** Forgets lock [id] without an ending, because it could not start. Its [turn] may then be tried again. */
  fun cancelStart(id: String, turn: String? = null) {
    synchronized(LockStore::class.java) {
      if (load()?.id != id) return
      // In one write. A lock without its start would run without the app knowing about it.
      prefs.edit()
        .remove("id")
        .putStringSet("starts", startsWithout(id))
        .putStringSet("handled", texts("handled") - setOfNotNull(turn))
        .commit()
    }
  }

  /** Time focused at the last check. Used after a force stop, when the real end is not known exactly. */
  var lastFocusedMs: Long
    get() = prefs.getLong("focusedMs", 0)
    set(value) = prefs.edit().putLong("focusedMs", value).apply()

  // Written straight away, because the phone may be switched off at any moment.
  private fun save(lock: LockState) {
    prefs.edit().put(lock).commit()
  }

  private fun SharedPreferences.Editor.put(lock: LockState): SharedPreferences.Editor =
    putString("id", lock.id)
      .putLong("durationMs", lock.durationMs)
      .putLong("startElapsed", lock.startElapsed)
      .putLong("endElapsed", lock.endElapsed)
      .putLong("endWall", lock.endWall)
      .putInt("bootCount", lock.bootCount)
      .putStringSet("allowed", lock.allowed)
      .putInt("timesLonger", lock.timesLonger)
      .putBoolean("isFromRoutine", lock.isFromRoutine)
      .putLong("focusPartMs", lock.focusMs)
      .putLong("breakPartMs", lock.breakMs)

  private fun texts(name: String): Set<String> = prefs.getStringSet(name, emptySet()).orEmpty().toSet()

  private fun bootCount(): Int = Settings.Global.getInt(context.contentResolver, Settings.Global.BOOT_COUNT, 0)
}
