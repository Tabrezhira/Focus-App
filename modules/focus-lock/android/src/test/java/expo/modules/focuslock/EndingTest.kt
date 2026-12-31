package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class EndingTest {
  private val ending = Ending("3f-9a", EndReason.PARACHUTE, focusedMs = 1_200_000, endedAt = 1_800_000_000_000, timesLonger = 2)

  @Test fun `comes back the same after saving`() = assertEquals(ending, Ending.fromText(ending.toText()))

  @Test fun `reads an ending that was saved by version 0_5`() =
    assertEquals(ending.copy(timesLonger = 0), Ending.fromText("3f-9a|PARACHUTE|1200000|1800000000000"))

  @Test fun `ignores text it can't read`() {
    assertNull(Ending.fromText(""))
    assertNull(Ending.fromText("a|UNKNOWN|1|2"))
    assertNull(Ending.fromText("a|COMPLETED|x|2"))
  }
}
