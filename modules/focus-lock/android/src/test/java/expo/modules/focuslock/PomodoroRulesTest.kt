package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class PomodoroRulesTest {
  private val min = 60_000L
  // 2 cycles of 25 and 5 minutes from 10:00, so 55 minutes in all.
  private val lock = LockState(
    id = "a", durationMs = 55 * min, startElapsed = 100 * min, endElapsed = 155 * min, endWall = 1_000 * min,
    bootCount = 7, allowed = emptySet(), focusMs = 25 * min, breakMs = 5 * min,
  )

  private fun partAfter(minutes: Double) = PomodoroRules.partAt(lock, 55 * min - (minutes * min).toLong())

  @Test fun `the last cycle has no break`() {
    assertEquals(55 * min, PomodoroRules.lengthMs(25 * min, 5 * min, 2))
    assertEquals(115 * min, PomodoroRules.lengthMs(25 * min, 5 * min, 4))
  }

  @Test fun `focus and break follow each other`() {
    assertEquals(Part(isBreak = false, cycle = 1, leftMs = 25 * min), partAfter(0.0))
    assertEquals(Part(isBreak = false, cycle = 1, leftMs = 30_000), partAfter(24.5))
    assertEquals(Part(isBreak = true, cycle = 1, leftMs = 5 * min), partAfter(25.0))
    assertEquals(Part(isBreak = true, cycle = 1, leftMs = 3 * min), partAfter(27.0))
    assertEquals(Part(isBreak = false, cycle = 2, leftMs = 25 * min), partAfter(30.0))
    assertEquals(Part(isBreak = false, cycle = 2, leftMs = 0), partAfter(55.0))
  }

  @Test fun `a normal lock is one focus part`() {
    val normal = lock.copy(focusMs = 0, breakMs = 0)
    assertEquals(Part(isBreak = false, cycle = 1, leftMs = 40 * min), PomodoroRules.partAt(normal, 40 * min))
    assertEquals(15 * min, LockRules.focusedMs(normal, 40 * min))
    assertNull(PomodoroRules.untilNextStep(normal, 40 * min))
  }

  @Test fun `only focus time counts`() {
    fun focused(minutes: Long) = LockRules.focusedMs(lock, (55 - minutes) * min) / min
    assertEquals(listOf(0L, 10L, 25L, 25L, 25L, 35L, 50L), listOf(0L, 10L, 25L, 27L, 30L, 40L, 55L).map(::focused))
  }

  @Test fun `a restart lands in the right part`() {
    // It started at 945 on the clock. The internal timer begins again at 0.
    fun partAt(wall: Long) = PomodoroRules.partAt(lock, LockRules.remainingMs(lock, nowElapsed = 1, nowWall = wall * min, bootCount = 8))
    assertEquals(Part(isBreak = true, cycle = 1, leftMs = 3 * min), partAt(945 + 27))
    assertEquals(Part(isBreak = false, cycle = 2, leftMs = 20 * min), partAt(945 + 35))
  }

  @Test fun `a changed clock changes nothing, also with a restart after it`() {
    val now = 127 * min // In the break, 3 minutes left.
    for (wall in listOf(5L, 5_000L)) {
      val left = LockRules.remainingMs(lock, now, wall * min, 7)
      assertEquals(Part(isBreak = true, cycle = 1, leftMs = 3 * min), PomodoroRules.partAt(lock, left))
      val moved = LockRules.followClock(lock, now, wall * min, 7)!!
      val after = LockRules.remainingMs(moved, nowElapsed = 1, nowWall = (wall + 1) * min, bootCount = 8)
      assertEquals(Part(isBreak = true, cycle = 1, leftMs = 2 * min), PomodoroRules.partAt(moved, after))
    }
  }

  @Test fun `stays the same after the timer is anchored again`() {
    val again = LockRules.reanchor(lock, nowElapsed = 1, nowWall = 972 * min, bootCount = 8)
    assertEquals(Part(isBreak = true, cycle = 1, leftMs = 3 * min), PomodoroRules.partAt(again, 28 * min))
  }

  @Test fun `can't be made longer`() = assertNull(LockRules.longer(lock, 110 * min, 955 * min, 7))

  @Test fun `says when a break starts and 1 minute before it ends`() {
    fun messageAt(minutes: Double, breakMs: Long = 5 * min) = PomodoroRules.messageAt(partAfter(minutes), breakMs)
    assertNull(messageAt(24.9))
    assertEquals(BreakMessage.STARTED, messageAt(25.0))
    assertEquals(BreakMessage.STARTED, messageAt(28.9))
    assertEquals(BreakMessage.ENDS_SOON, messageAt(29.0))
    assertNull(messageAt(30.0))
  }

  @Test fun `a break of 1 minute has only the first message`() {
    val short = lock.copy(durationMs = 51 * min, breakMs = min)
    val part = PomodoroRules.partAt(short, 25 * min + 30_000)
    assertEquals(Part(isBreak = true, cycle = 1, leftMs = 30_000), part)
    assertEquals(BreakMessage.STARTED, PomodoroRules.messageAt(part, short.breakMs))
    assertEquals(30_000L, PomodoroRules.untilNextStep(short, 25 * min + 30_000))
  }

  @Test fun `wakes the phone at each change and before a break ends`() {
    fun until(minutes: Double) = PomodoroRules.untilNextStep(lock, 55 * min - (minutes * min).toLong())
    assertEquals(25 * min, until(0.0))
    assertEquals(4 * min, until(25.0))
    assertEquals(1 * min, until(29.0))
    assertEquals(25 * min, until(30.0))
    assertNull(until(55.0))
  }
}
