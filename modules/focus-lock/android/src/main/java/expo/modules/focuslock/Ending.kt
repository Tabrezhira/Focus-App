// How a lock ended. Kept by the module until the app has saved it in the database.
package expo.modules.focuslock

enum class EndReason { COMPLETED, PARACHUTE, INTERRUPTED }

/** [endedAt] is the phone's clock, [focusedMs] the time that passed during the lock. */
data class Ending(
  val id: String,
  val reason: EndReason,
  val focusedMs: Long,
  val endedAt: Long,
  /** How often the lock was made 15 minutes longer. */
  val timesLonger: Int = 0,
) {
  fun toText(): String = "$id|$reason|$focusedMs|$endedAt|$timesLonger"

  companion object {
    /** Reads an ending back, or null if the text is damaged. */
    fun fromText(text: String): Ending? {
      val parts = text.split('|')
      // Version 0.5 saved 4 parts, without the last one.
      if (parts.size !in 4..5) return null
      val reason = EndReason.entries.find { it.name == parts[1] } ?: return null
      val focusedMs = parts[2].toLongOrNull() ?: return null
      val endedAt = parts[3].toLongOrNull() ?: return null
      return Ending(parts[0], reason, focusedMs, endedAt, parts.getOrNull(4)?.toIntOrNull() ?: 0)
    }
  }
}
