// When the floating timer shows, what it says and where it is. Kept free of Android code so it can be unit tested.
package expo.modules.focuslock

import kotlin.math.roundToInt

object TimerRules {
  private const val HOURS_FROM_SECONDS = 180 * 60L

  /** True if no app on the screen hides the timer. Both apps count in split screen. */
  fun mayShow(onScreen: Set<String>, hiddenIn: Set<String>): Boolean =
    onScreen.isNotEmpty() && onScreen.none { it in hiddenIn }

  /** The time left, the same text as formatRemaining gives the Lock screen in lock-status.ts. */
  fun text(ms: Long): String {
    val total = roundUp(ms, 1_000)
    val minutes = total / 60
    if (total <= HOURS_FROM_SECONDS) return "$minutes:${two(total % 60)}"
    return "${minutes / 60}:${two(minutes % 60)}:${two(total % 60)}"
  }

  /** The time left for a screen reader, the same as spokenRemaining in lock-status.ts. */
  fun spoken(ms: Long): String {
    val total = roundUp(ms, 60_000)
    if (total <= HOURS_FROM_SECONDS / 60) return "${count(total, "minute")} left"
    val rest = if (total % 60 == 0L) "" else " ${count(total % 60, "minute")}"
    return "${count(total / 60, "hour")}$rest left"
  }

  /** How long until [text] changes. */
  fun untilNextText(ms: Long): Long = (ms - 1).mod(1_000L) + 1

  /** A place on the screen as a part of the free [room], so it still fits after the phone is turned. */
  fun fraction(position: Int, room: Int): Float = if (room <= 0) 0f else (position.toFloat() / room).coerceIn(0f, 1f)

  /** The place that belongs to a [fraction], never outside the screen. */
  fun position(fraction: Float, room: Int): Int = (fraction.coerceIn(0f, 1f) * room.coerceAtLeast(0)).roundToInt()

  private fun roundUp(ms: Long, unit: Long): Long = (ms + unit - 1) / unit

  private fun two(number: Long): String = number.toString().padStart(2, '0')

  private fun count(number: Long, unit: String): String = "$number $unit${if (number == 1L) "" else "s"}"
}
