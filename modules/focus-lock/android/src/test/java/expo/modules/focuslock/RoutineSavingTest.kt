package expo.modules.focuslock

import java.time.DayOfWeek.MONDAY
import java.time.DayOfWeek.SUNDAY
import java.time.LocalDate
import java.time.LocalTime
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RoutineSavingTest {
  private val routine =
    Routine("r1", "Read | relax", setOf(MONDAY, SUNDAY), LocalTime.of(22, 30), LocalTime.of(7, 5), since = 1_800_000_000_000)
  private val start = RoutineStart("s1", "r1", 1_800_000_000_000, 3_600_000, suitcaseCount = 3, date = LocalDate.of(2027, 1, 4), bag = 2)

  @Test fun `a routine comes back the same after saving, also with a bar in its name`() =
    assertEquals(routine, Routine.fromText(routine.toText()))

  @Test fun `a start comes back the same after saving`() = assertEquals(start, RoutineStart.fromText(start.toText()))

  @Test fun `reads a start that was saved by version 0_5`() =
    assertEquals(start.copy(bag = null), RoutineStart.fromText("s1|r1|1800000000000|3600000|3|2027-01-04"))

  @Test fun `ignores text it can't read`() {
    assertNull(Routine.fromText(""))
    assertNull(Routine.fromText("r1|18|22:30|07:00|1|x"))
    assertNull(Routine.fromText("r1|17|22:99|07:00|1|x"))
    assertNull(RoutineStart.fromText("s1|r1|1|2|3|monday"))
  }

  @Test fun `remembers turns for 60 days, so moving the clock doesn't bring one back`() {
    val keys = setOf("a|2027-01-01", "a|2027-01-12", "b|2027-03-10", "missing:a|2027-01-02", "damaged")
    assertEquals(setOf("a|2027-01-12", "b|2027-03-10"), RoutineRules.recent(keys, LocalDate.of(2027, 3, 10)))
  }
}
