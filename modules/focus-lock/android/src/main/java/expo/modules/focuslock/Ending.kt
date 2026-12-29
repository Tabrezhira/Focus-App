// How a lock ended. Kept by the module until the app has saved it in the database.
package expo.modules.focuslock

enum class EndReason { COMPLETED, PARACHUTE, INTERRUPTED }

/** [endedAt] is the phone's clock, [focusedMs] the time that passed during the lock. */
data class Ending(val id: String, val reason: EndReason, val focusedMs: Long, val endedAt: Long) {
  fun toText(): String = "$id|$reason|$focusedMs|$endedAt"

  companion object {
    /** Reads an ending back, or null if the text is damaged. */
    fun fromText(text: String): Ending? {
      val parts = text.split('|')
      if (parts.size != 4) return null
      val reason = EndReason.entries.find { it.name == parts[1] } ?: return null
      return Ending(parts[0], reason, parts[2].toLongOrNull() ?: return null, parts[3].toLongOrNull() ?: return null)
    }
  }
}
