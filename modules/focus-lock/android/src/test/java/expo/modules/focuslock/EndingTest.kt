package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class EndingTest {
  private val ending = Ending("3f-9a", EndReason.PARACHUTE, focusedMs = 1_200_000, endedAt = 1_800_000_000_000)

  @Test fun `comes back the same after saving`() = assertEquals(ending, Ending.fromText(ending.toText()))

  @Test fun `ignores text it can't read`() {
    assertNull(Ending.fromText(""))
    assertNull(Ending.fromText("a|UNKNOWN|1|2"))
    assertNull(Ending.fromText("a|COMPLETED|x|2"))
  }
}
