package expo.modules.focuslock

import java.time.DayOfWeek.FRIDAY
import java.time.DayOfWeek.MONDAY
import java.time.DayOfWeek.SUNDAY
import java.time.DayOfWeek.TUESDAY
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RoutineRulesTest {
  private val dubai = ZoneId.of("Asia/Dubai")
  private val berlin = ZoneId.of("Europe/Berlin")

  // 4 January 2027 is a Monday.
  private fun at(text: String, zone: ZoneId = dubai) = LocalDateTime.parse(text).atZone(zone).toInstant().toEpochMilli()
  private fun minutes(n: Int) = n * 60_000L

  private val work = Routine("work", "Deep Work", setOf(MONDAY, TUESDAY), LocalTime.of(9, 0), LocalTime.of(11, 0), since = 0)
  private val night = Routine("night", "Digital Sunset", setOf(FRIDAY), LocalTime.of(22, 30), LocalTime.of(7, 0), since = 0)

  private fun due(routine: Routine, now: Long, handled: Set<String> = emptySet(), zone: ZoneId = dubai) =
    RoutineRules.due(listOf(routine), handled, now, zone)

  private fun next(routines: List<Routine>, now: Long, handled: Set<String> = emptySet(), zone: ZoneId = dubai) =
    RoutineRules.nextCheck(routines, handled, now, zone)

  @Test fun `is due from its start time on the chosen days only`() {
    assertNull(due(work, at("2027-01-04T08:59:59")))
    assertEquals(at("2027-01-04T11:00"), due(work, at("2027-01-04T09:00"))?.end)
    assertNull(due(work, at("2027-01-06T09:00")))
  }

  @Test fun `an end before the start is on the next day`() {
    val turn = due(night, at("2027-01-08T22:30"))
    assertEquals(at("2027-01-09T07:00"), turn?.end)
    // Still Friday's turn after midnight. Saturday evening has none.
    assertEquals(turn, due(night, at("2027-01-09T00:10")))
    assertNull(due(night, at("2027-01-09T22:30")))
  }

  @Test fun `a turn from Sunday runs into Monday`() {
    val sunday = night.copy(days = setOf(SUNDAY))
    assertEquals(at("2027-01-04T07:00"), due(sunday, at("2027-01-04T06:00"))?.end)
  }

  @Test fun `a late start needs at least 5 minutes`() {
    assertEquals(minutes(60), due(work, at("2027-01-04T10:00"))!!.end - at("2027-01-04T10:00"))
    assertEquals("work", due(work, at("2027-01-04T10:55"))?.routine?.id)
    assertNull(due(work, at("2027-01-04T10:55:01")))
  }

  @Test fun `starts once for each chosen day`() {
    val monday = due(work, at("2027-01-04T09:00"))!!
    assertNull(due(work, at("2027-01-04T09:40"), setOf(monday.key)))
    assertEquals("work", due(work, at("2027-01-05T09:00"), setOf(monday.key))?.routine?.id)
  }

  @Test fun `a parachute deals with the turns that are going on`() {
    val now = at("2027-01-04T09:40")
    val keys = RoutineRules.current(listOf(work, night), now, dubai).map { it.key }.toSet()
    assertEquals(setOf("work|09:00|2027-01-04"), keys)
    assertNull(due(work, now, keys))
  }

  @Test fun `a routine saved in the middle waits for its next turn`() {
    val saved = work.copy(since = at("2027-01-04T09:30"))
    assertNull(due(saved, at("2027-01-04T09:31")))
    assertEquals(at("2027-01-05T08:55"), next(listOf(saved), at("2027-01-04T09:31")))
    assertEquals("work", due(saved, at("2027-01-05T09:00"))?.routine?.id)
  }

  @Test fun `a routine saved while the clock was ahead still starts`() {
    val saved = work.copy(since = at("2028-01-01T00:00"))
    assertEquals("work", due(saved, at("2027-01-04T09:00"))?.routine?.id)
    assertEquals(at("2027-01-04T08:55"), next(listOf(saved), at("2027-01-04T08:00")))
  }

  @Test fun `a routine saved in the middle stays closed if the clock then goes back a little`() {
    // Saved at a shown 09:30, but the clock was 20 minutes ahead.
    val saved = work.copy(since = at("2027-01-04T09:30"))
    assertNull(due(saved, at("2027-01-04T09:10")))
    assertEquals("work", due(saved, at("2027-01-05T09:00"))?.routine?.id)
  }

  @Test fun `the next check is the notice, then the start`() {
    assertEquals(at("2027-01-04T08:55"), next(listOf(work), at("2027-01-04T08:00")))
    assertEquals(at("2027-01-04T09:00"), next(listOf(work), at("2027-01-04T08:55")))
    // Tuesday is the last day of this week, so Monday is next.
    assertEquals(at("2027-01-11T08:55"), next(listOf(work), at("2027-01-05T09:00")))
    assertEquals(at("2027-01-04T08:55"), next(listOf(night, work), at("2027-01-04T00:00")))
    assertNull(next(emptyList(), at("2027-01-04T08:00")))
  }

  @Test fun `finds a turn that is a whole week away`() {
    assertEquals(at("2027-01-15T22:25"), next(listOf(night), at("2027-01-08T22:30")))
  }

  @Test fun `announces a routine in the last 5 minutes before it`() {
    fun notice(routine: Routine, now: String) = RoutineRules.toAnnounce(listOf(routine), emptySet(), at(now), dubai)
    assertNull(notice(work, "2027-01-04T08:54:59"))
    assertEquals("work", notice(work, "2027-01-04T08:55")?.routine?.id)
    assertNull(notice(work, "2027-01-04T09:00"))
  }

  @Test fun `does not announce twice, or if it was saved in the last 5 minutes`() {
    val now = at("2027-01-04T08:57")
    val turn = RoutineRules.toAnnounce(listOf(work), emptySet(), now, dubai)!!
    assertNull(RoutineRules.toAnnounce(listOf(work), setOf(turn.key), now, dubai))
    val saved = work.copy(since = at("2027-01-04T08:56"))
    assertNull(RoutineRules.toAnnounce(listOf(saved), emptySet(), now, dubai))
    assertEquals(at("2027-01-04T09:00"), next(listOf(saved), now))
  }

  @Test fun `follows the phone's time zone`() {
    assertEquals(at("2027-01-04T09:00", berlin), due(work, at("2027-01-04T09:00", berlin), zone = berlin)?.start)
    // The same day in another time zone is not a second turn.
    val monday = due(work, at("2027-01-04T09:00"))!!
    assertNull(due(work, at("2027-01-04T09:00", berlin), setOf(monday.key), berlin))
  }

  @Test fun `keeps local times when the clocks change`() {
    val saturday = night.copy(days = setOf(java.time.DayOfWeek.SATURDAY))
    // One hour is skipped in the night to 28 March 2027 in Berlin.
    val turn = due(saturday, at("2027-03-27T22:30", berlin), zone = berlin)!!
    assertEquals(at("2027-03-28T07:00", berlin), turn.end)
    assertEquals(minutes(7 * 60 + 30), turn.end - turn.start)
  }

  private fun step(now: String, handled: Set<String> = emptySet(), isLocked: Boolean = false, canBlock: Boolean = true) =
    RoutineRules.step(listOf(work), handled, isLocked, canBlock, at(now), dubai)

  @Test fun `starts a lock for the time that is left`() {
    assertEquals(minutes(120), (step("2027-01-04T09:00") as Step.Start).durationMs)
    assertEquals(minutes(90), (step("2027-01-04T09:30") as Step.Start).durationMs)
    assertEquals(Step.Nothing, step("2027-01-04T08:59"))
  }

  @Test fun `waits for a running lock and starts right after it`() {
    assertEquals(Step.Nothing, step("2027-01-04T09:00", isLocked = true))
    assertEquals(minutes(110), (step("2027-01-04T09:10") as Step.Start).durationMs)
  }

  @Test fun `does not start without the permissions, and starts the rest once they are back`() {
    assertEquals("work", (step("2027-01-04T09:00", canBlock = false) as Step.Missing).turn.routine.id)
    assertEquals(minutes(60), (step("2027-01-04T10:00") as Step.Start).durationMs)
  }

  @Test fun `does not start again after a parachute`() =
    assertEquals(Step.Nothing, step("2027-01-04T09:40", handled = setOf("work|09:00|2027-01-04")))

  @Test fun `starts again the same day if it was changed to a later time`() {
    val monday = due(work, at("2027-01-04T09:00"))!!
    val changed = work.copy(start = LocalTime.of(15, 0), end = LocalTime.of(16, 0), since = at("2027-01-04T12:00"))
    assertEquals(at("2027-01-04T16:00"), due(changed, at("2027-01-04T15:00"), setOf(monday.key))?.end)
    // Saving it with the same times doesn't bring back a turn that is over.
    assertNull(due(work.copy(since = at("2027-01-04T08:00")), at("2027-01-04T09:40"), setOf(monday.key)))
  }
}
