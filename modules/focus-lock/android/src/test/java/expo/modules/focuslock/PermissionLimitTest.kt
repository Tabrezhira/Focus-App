package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Test

class PermissionLimitTest {
  private val limit = PermissionLimit()

  @Test fun `nothing happens while the permissions are on`() =
    assertEquals(PermissionLimit.State.OK, limit.check(allOn = true, nowElapsed = 0))

  @Test fun `warns first and ends the lock after 1 minute`() {
    assertEquals(PermissionLimit.State.WARN, limit.check(allOn = false, nowElapsed = 1_000))
    assertEquals(PermissionLimit.State.WARN, limit.check(allOn = false, nowElapsed = 60_999))
    assertEquals(PermissionLimit.State.TOO_LATE, limit.check(allOn = false, nowElapsed = 61_000))
  }

  @Test fun `in a break it only warns, and the minute starts when the break ends`() {
    fun check(seconds: Long, isBreak: Boolean) = limit.check(allOn = false, seconds * 1_000, isBreak)
    assertEquals(PermissionLimit.State.WARN, check(0, isBreak = true))
    assertEquals(PermissionLimit.State.WARN, check(299, isBreak = true))
    assertEquals(PermissionLimit.State.WARN, check(300, isBreak = false))
    assertEquals(PermissionLimit.State.WARN, check(359, isBreak = false))
    assertEquals(PermissionLimit.State.TOO_LATE, check(360, isBreak = false))
  }

  @Test fun `turning it back on in time starts a new minute next time`() {
    limit.check(allOn = false, nowElapsed = 0)
    assertEquals(PermissionLimit.State.OK, limit.check(allOn = true, nowElapsed = 59_000))
    assertEquals(PermissionLimit.State.WARN, limit.check(allOn = false, nowElapsed = 70_000))
  }
}
