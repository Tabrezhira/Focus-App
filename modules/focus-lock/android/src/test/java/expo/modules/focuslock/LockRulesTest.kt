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
    fun name(last: String) =
      LockRules.blockedApp(linkedSetOf("video", "chat"), last, setOf("maps"), setOf("home"), calls = setOf("phone"))
    assertEquals("chat", name(last = "chat"))
    assertEquals("video", name(last = "maps"))
    assertEquals(null, name(last = "phone"))
  }
}
