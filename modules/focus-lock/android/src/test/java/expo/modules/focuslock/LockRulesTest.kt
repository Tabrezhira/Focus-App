package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LockRulesTest {
  private val lock = LockState(
    durationMs = 60_000, endElapsed = 100_000, endWall = 5_000_000, bootCount = 7, allowed = setOf("maps"),
  )
  private val alwaysOpen = setOf("home", "phone", "settings")

  @Test fun `blocks an app that is not allowed`() = assertTrue(LockRules.isBlocked("video", lock.allowed, alwaysOpen))

  @Test fun `opens a packed app`() = assertFalse(LockRules.isBlocked("maps", lock.allowed, alwaysOpen))

  @Test fun `never blocks the always open apps`() =
    alwaysOpen.forEach { assertFalse(LockRules.isBlocked(it, emptySet(), alwaysOpen)) }

  @Test fun `does not block when the open app is unknown`() =
    assertFalse(LockRules.isBlocked(null, lock.allowed, alwaysOpen))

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
}
