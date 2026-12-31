// When routines start, kept free of Android code so it can be unit tested. Overlaps are checked in the app.
package expo.modules.focuslock

import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** A routine that is switched on. [days] are the days it starts, [since] is when it was last saved or switched on. */
data class Routine(
  val id: String,
  val name: String,
  val days: Set<DayOfWeek>,
  val start: LocalTime,
  val end: LocalTime,
  val since: Long,
) {
  // The name is last, so it may contain the character between the parts.
  fun toText(): String = listOf(id, days.map { it.value }.sorted().joinToString(""), start, end, since, name).joinToString("|")

  companion object {
    /** Reads a routine back, or null if the text is damaged. */
    fun fromText(text: String): Routine? = runCatching {
      val (id, days, start, end) = text.split('|')
      val (since, name) = text.split('|', limit = 6).drop(4)
      Routine(id, name, days.map { DayOfWeek.of(it.digitToInt()) }.toSet(), LocalTime.parse(start), LocalTime.parse(end), since.toLong())
    }.getOrNull()
  }
}

/** One day's turn of a routine. [start] and [end] are times on the phone's clock. */
data class Turn(val routine: Routine, val date: LocalDate, val start: Long, val end: Long) {
  /** Names this turn. By local time and date, so another time zone doesn't make a second one. */
  val key: String get() = "${routine.id}|${routine.start}|$date"
}

/** A lock that a routine started, kept until the app has saved it. [id] is the lock's. */
data class RoutineStart(
  val id: String,
  val routineId: String,
  val startedAt: Long,
  val durationMs: Long,
  val suitcaseCount: Int,
  val date: LocalDate,
  /** The bag it uses. Empty if it was saved before there were 3. */
  val bag: Int? = null,
) {
  fun toText(): String = listOfNotNull(id, routineId, startedAt, durationMs, suitcaseCount, date, bag).joinToString("|")

  companion object {
    /** Reads a start back, or null if the text is damaged. */
    fun fromText(text: String): RoutineStart? = runCatching {
      val parts = text.split('|')
      val date = LocalDate.parse(parts[5])
      RoutineStart(parts[0], parts[1], parts[2].toLong(), parts[3].toLong(), parts[4].toInt(), date, parts.getOrNull(6)?.toInt())
    }.getOrNull()
  }
}

/** What to do about routines right now. */
sealed interface Step {
  data object Nothing : Step
  data class Start(val turn: Turn, val durationMs: Long) : Step

  /** A routine should start, but a permission that blocking needs is off. */
  data class Missing(val turn: Turn) : Step
}

object RoutineRules {
  private const val MINUTE_MS = 60_000L
  private const val DAY_MS = 24 * 60 * MINUTE_MS
  private const val DAYS_REMEMBERED = 60L
  private const val NOTICE_MS = 5 * MINUTE_MS

  // As short as the dial's shortest session.
  private const val SHORTEST_MS = 5 * MINUTE_MS

  /** Decides what to do now. A running lock is never replaced: this is asked again when it ends. */
  fun step(
    routines: List<Routine>,
    handled: Set<String>,
    isLocked: Boolean,
    canBlock: Boolean,
    now: Long,
    zone: ZoneId,
  ): Step {
    val turn = if (isLocked) null else due(routines, handled, now, zone)
    return when {
      turn == null -> Step.Nothing
      !canBlock -> Step.Missing(turn)
      else -> Step.Start(turn, turn.end - now)
    }
  }

  /** The [keys] still worth remembering. Long, so moving the clock forward and back doesn't start one again. */
  fun recent(keys: Set<String>, today: LocalDate): Set<String> = keys.filter {
    val date = runCatching { LocalDate.parse(it.substringAfterLast('|')) }.getOrNull()
    date != null && date >= today.minusDays(DAYS_REMEMBERED)
  }.toSet()

  /** The turn that must start now, or null. [handled] has the keys of turns that were already dealt with. */
  fun due(routines: List<Routine>, handled: Set<String>, now: Long, zone: ZoneId): Turn? =
    current(routines, now, zone)
      .filter { it.key !in handled && counts(it, now) && it.end - now >= SHORTEST_MS }
      .maxByOrNull { it.start }

  /** Every turn whose time is now, whether it started or not. */
  fun current(routines: List<Routine>, now: Long, zone: ZoneId): List<Turn> =
    turns(routines, now, zone).filter { now >= it.start && now < it.end }

  /** The turn to announce now, or null. */
  fun toAnnounce(routines: List<Routine>, announced: Set<String>, now: Long, zone: ZoneId): Turn? =
    turns(routines, now, zone).find {
      it.key !in announced && now >= it.start - NOTICE_MS && now < it.start && hasNotice(it, now)
    }

  /** When to look again: at the next notice or start. Null if no routine will start. */
  fun nextCheck(routines: List<Routine>, handled: Set<String>, now: Long, zone: ZoneId): Long? =
    turns(routines, now, zone)
      .filter { it.key !in handled && counts(it, now) }
      .flatMap { listOfNotNull(it.start, (it.start - NOTICE_MS).takeIf { _ -> hasNotice(it, now) }) }
      .filter { it > now }
      .minOrNull()

  /** False for a turn that had already begun when the routine was saved. */
  private fun counts(turn: Turn, now: Long): Boolean = wasSavedBy(turn.start, turn.routine, now)

  private fun hasNotice(turn: Turn, now: Long): Boolean = wasSavedBy(turn.start - NOTICE_MS, turn.routine, now)

  // Saved more than a day in the future means the clock was far ahead then. Such a routine would otherwise wait until that
  // date. A smaller difference is ignored, or a clock that goes back a little would start a turn in the middle.
  private fun wasSavedBy(time: Long, routine: Routine, now: Long): Boolean =
    routine.since <= time || routine.since > now + DAY_MS

  /** All turns from yesterday, which may still be going on, to the same weekday next week. */
  private fun turns(routines: List<Routine>, now: Long, zone: ZoneId): List<Turn> {
    val today = Instant.ofEpochMilli(now).atZone(zone).toLocalDate()
    return (-1L..7L).map(today::plusDays).flatMap { date ->
      routines.filter { date.dayOfWeek in it.days }.map { turn(it, date, zone) }
    }
  }

  private fun turn(routine: Routine, date: LocalDate, zone: ZoneId): Turn {
    val endDate = if (routine.end <= routine.start) date.plusDays(1) else date
    fun millis(day: LocalDate, time: LocalTime) = day.atTime(time).atZone(zone).toInstant().toEpochMilli()
    return Turn(routine, date, millis(date, routine.start), millis(endDate, routine.end))
  }
}
