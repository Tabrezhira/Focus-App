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

  @Test fun `turning it back on in time starts a new minute next time`() {
    limit.check(allOn = false, nowElapsed = 0)
    assertEquals(PermissionLimit.State.OK, limit.check(allOn = true, nowElapsed = 59_000))
    assertEquals(PermissionLimit.State.WARN, limit.check(allOn = false, nowElapsed = 70_000))
  }
}
