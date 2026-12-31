package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LockRulesTest {
  private val lock = LockState(
    id = "a", durationMs = 60_000, startElapsed = 40_000, endElapsed = 100_000, endWall = 5_000_000, bootCount = 7,
    allowed = setOf("maps"),
  )
  private val alwaysOpen = setOf("home", "phone", "settings")

  private fun blocked(vararg onScreen: String, last: String? = onScreen.lastOrNull()) =
    LockRules.blockedApp(onScreen.toSet(), last, lock.allowed, alwaysOpen, calls = setOf("phone")) != null

  @Test fun `blocks an app that is not allowed`() = assertTrue(blocked("video"))

  @Test fun `opens a packed app`() = assertFalse(blocked("maps"))

  @Test fun `never blocks the always open apps`() = alwaysOpen.forEach { assertFalse(blocked(it)) }

  @Test fun `does not block when the open app is unknown`() = assertFalse(blocked())

  @Test fun `blocks split screen if either app is blocked`() {
    assertTrue(blocked("video", "home"))
    assertTrue(blocked("maps", "video"))
    assertTrue(blocked("video", "settings"))
  }

  @Test fun `opens split screen with two allowed apps`() = assertFalse(blocked("maps", "settings"))

  @Test fun `never covers a call, even next to a blocked app`() = assertFalse(blocked("video", "phone"))

  @Test fun `covers a blocked app once Phone has left the screen`() = assertTrue(blocked("video", last = "phone"))

  @Test fun `a changed clock followed by a restart does not end the lock`() {
    val now = 60_000L // 40 seconds left
    val moved = LockRules.followClock(lock, nowElapsed = now, nowWall = 9_000_000, bootCount = 7)!!
    assertEquals(40_000, LockRules.remainingMs(moved, nowElapsed = 500, nowWall = 9_000_000, bootCount = 8))
    assertEquals(40_000, LockRules.remainingMs(moved, nowElapsed = now, nowWall = 9_000_000, bootCount = 7))
  }

  @Test fun `saves nothing while the clock is right, or after a restart`() {
    assertEquals(null, LockRules.followClock(lock, nowElapsed = 60_000, nowWall = 4_960_500, bootCount = 7))
    assertEquals(null, LockRules.followClock(lock, nowElapsed = 500, nowWall = 9_000_000, bootCount = 8))
  }

  @Test fun `only the test version can cancel a lock`() {
    assertTrue(LockRules.canCancel("app.focus.personal.test"))
    assertFalse(LockRules.canCancel("app.focus.personal"))
  }

  @Test fun `counts down with the internal timer`() =
    assertEquals(40_000, LockRules.remainingMs(lock, nowElapsed = 60_000, nowWall = 4_960_000, bootCount = 7))

  @Test fun `moving the clock forward does not end the lock`() =
    assertEquals(40_000, LockRules.remainingMs(lock, nowElapsed = 60_000, nowWall = 9_000_000, bootCount = 7))

  @Test fun `never goes below zero`() =
    assertEquals(0, LockRules.remainingMs(lock, nowElapsed = 200_000, nowWall = 0, bootCount = 7))

  @Test fun `uses the saved end time after a restart`() =
    assertEquals(30_000, LockRules.remainingMs(lock, nowElapsed = 500, nowWall = 4_970_000, bootCount = 8))

  @Test fun `a clock set back during a restart cannot make the lock longer`() =
    assertEquals(60_000, LockRules.remainingMs(lock, nowElapsed = 500, nowWall = 0, bootCount = 8))

  @Test fun `after a restart the internal timer takes over again`() {
    val moved = LockRules.reanchor(lock, nowElapsed = 500, nowWall = 4_970_000, bootCount = 8)
    assertEquals(30_000, LockRules.remainingMs(moved, nowElapsed = 500, nowWall = 9_000_000, bootCount = 8))
  }

  @Test fun `notices a restart even if the boot count is late`() =
    assertEquals(30_000, LockRules.remainingMs(lock, nowElapsed = 500, nowWall = 4_970_000, bootCount = 7))

  @Test fun `counts the time so far`() {
    assertEquals(20_000, LockRules.focusedMs(lock, remainingMs = 40_000))
    assertEquals(60_000, LockRules.focusedMs(lock, remainingMs = 0))
  }

  @Test fun `a lock found without its service continues, ends or was force stopped`() {
    assertEquals(null, LockRules.endingAfterStop(remainingMs = 5_000, forceStopped = false))
    assertEquals(EndReason.COMPLETED, LockRules.endingAfterStop(remainingMs = 0, forceStopped = false))
    assertEquals(EndReason.INTERRUPTED, LockRules.endingAfterStop(remainingMs = 5_000, forceStopped = true))
    assertEquals(EndReason.INTERRUPTED, LockRules.endingAfterStop(remainingMs = 0, forceStopped = true))
  }

  @Test fun `a parachute pulled when the time is up isn't used`() {
    assertEquals(EndReason.PARACHUTE, LockRules.reasonForParachute(remainingMs = 1))
    assertEquals(EndReason.COMPLETED, LockRules.reasonForParachute(remainingMs = 0))
  }

  @Test fun `names the blocked app, the last one opened first`() {
    fun name(last: String, vararg others: String) = LockRules.blockedApp(
      linkedSetOf("video", "chat", *others), last, setOf("maps"), setOf("home", "phone"), calls = setOf("phone"),
    )
    assertEquals("chat", name(last = "chat"))
    assertEquals("video", name(last = "maps"))
    assertEquals(null, name("phone", "phone"))
  }

  @Test fun `the phone's own Clock app is known, also when Android doesn't call it built in`() {
    // Samsung updates its Clock app from its own store, and it then no longer counts as built in.
    assertTrue(LockRules.isPhoneClock("com.sec.android.app.clockpackage", isBuiltIn = false))
    assertTrue(LockRules.isPhoneClock("com.google.android.deskclock", isBuiltIn = false))
    assertTrue(LockRules.isPhoneClock("com.maker.clock", isBuiltIn = true))
    assertFalse(LockRules.isPhoneClock("com.downloaded.alarm", isBuiltIn = false))
  }

  private val quarter = 15 * 60_000L
  private fun longer(lock: LockState, nowElapsed: Long = 60_000, nowWall: Long = 4_960_000, bootCount: Int = 7) =
    LockRules.longer(lock, nowElapsed, nowWall, bootCount)

  @Test fun `15 more minutes move the end and count as part of the lock`() {
    val more = longer(lock)!!
    assertEquals(40_000 + quarter, LockRules.remainingMs(more, nowElapsed = 60_000, nowWall = 4_960_000, bootCount = 7))
    assertEquals(20_000, LockRules.focusedMs(more, remainingMs = 40_000 + quarter))
    assertEquals(60_000 + quarter, LockRules.focusedMs(more, remainingMs = 0))
  }

  @Test fun `the longer time is still there after a restart`() {
    val more = longer(lock)!!
    assertEquals(30_000 + quarter, LockRules.remainingMs(more, nowElapsed = 500, nowWall = 4_970_000, bootCount = 8))
  }

  @Test fun `can be made longer right after a restart, before the timer was moved`() {
    val more = longer(lock, nowElapsed = 500, nowWall = 4_970_000, bootCount = 8)!!
    assertEquals(30_000 + quarter, LockRules.remainingMs(more, nowElapsed = 500, nowWall = 4_970_000, bootCount = 8))
  }

  @Test fun `can be made longer 4 times`() {
    val four = (1..4).fold(lock) { longest, _ -> longer(longest)!! }
    assertEquals(4, four.timesLonger)
    assertEquals(60_000 + 4 * quarter, four.durationMs)
    assertEquals(null, longer(four))
  }

  @Test fun `a lock whose time is up stays ended`() = assertEquals(null, longer(lock, nowElapsed = 100_000))

  @Test fun `a lock from a routine can't be made longer`() = assertEquals(null, longer(lock.copy(isFromRoutine = true)))
}
