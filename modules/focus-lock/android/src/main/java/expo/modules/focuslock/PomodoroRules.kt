// The parts of a Pomodoro. They follow from the time that has passed, so nothing about them is saved.
// Kept free of Android code so it can be unit tested.
package expo.modules.focuslock

/** Where a lock is now. A normal lock is one focus part. */
data class Part(val isBreak: Boolean, /** From 1. A break belongs to the cycle before it. */ val cycle: Int, val leftMs: Long)

enum class BreakMessage { STARTED, ENDS_SOON }

object PomodoroRules {
  private const val SOON_MS = 60_000L

  /** The length of all cycles together. The last one has no break. */
  fun lengthMs(focusMs: Long, breakMs: Long, cycles: Int): Long = cycles * (focusMs + breakMs) - breakMs

  /** The part that [lock] is in when it has [remainingMs] left in all. */
  fun partAt(lock: LockState, remainingMs: Long): Part {
    val passed = lock.durationMs - remainingMs
    val cycleMs = lock.focusMs + lock.breakMs
    if (lock.focusMs == 0L) return Part(isBreak = false, cycle = 1, leftMs = remainingMs)
    val cycle = (passed / cycleMs).toInt() + 1
    val inCycle = passed % cycleMs
    return when {
      remainingMs == 0L -> Part(isBreak = false, cycle, leftMs = 0)
      inCycle < lock.focusMs -> Part(isBreak = false, cycle, leftMs = lock.focusMs - inCycle)
      else -> Part(isBreak = true, cycle, leftMs = cycleMs - inCycle)
    }
  }

  /** The time that has passed without the breaks. */
  fun focusedMs(lock: LockState, remainingMs: Long): Long {
    val passed = lock.durationMs - remainingMs
    if (lock.focusMs == 0L) return passed
    val cycleMs = lock.focusMs + lock.breakMs
    return passed / cycleMs * lock.focusMs + (passed % cycleMs).coerceAtMost(lock.focusMs)
  }

  /** The message that belongs to this moment, or null during focus. */
  fun messageAt(part: Part, breakMs: Long): BreakMessage? = when {
    !part.isBreak -> null
    part.leftMs <= SOON_MS && breakMs > SOON_MS -> BreakMessage.ENDS_SOON
    else -> BreakMessage.STARTED
  }

  /** How long until the phone must be awake: the next part, or 1 minute before a break ends. Null if there is nothing. */
  fun untilNextStep(lock: LockState, remainingMs: Long): Long? {
    if (lock.focusMs == 0L || remainingMs == 0L) return null
    val part = partAt(lock, remainingMs)
    return if (part.isBreak && part.leftMs > SOON_MS) part.leftMs - SOON_MS else part.leftMs
  }
}
