package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class SuitcaseRulesTest {
  private val choices = setOf("maps", "music", "notes", "chat", "video")

  @Test fun `an uninstalled app leaves the Suitcase and the order stays`() =
    assertEquals(listOf("music", "maps"), SuitcaseRules.usable(listOf("music", "gone", "maps"), emptySet()) { it in choices })

  @Test fun `an app that became always open leaves the Suitcase`() =
    assertEquals(listOf("maps"), SuitcaseRules.usable(listOf("chat", "maps"), alwaysOpen = setOf("chat")) { it in choices })

  @Test fun `accepts up to 4 apps, or none`() {
    assertNull(SuitcaseRules.problem(listOf("maps", "music", "notes", "chat"), choices, isLocked = false))
    assertNull(SuitcaseRules.problem(emptyList(), choices, isLocked = false))
  }

  @Test fun `refuses a fifth app, a double app and an app that isn't in the list`() {
    assertNotNull(SuitcaseRules.problem(choices.toList(), choices, isLocked = false))
    assertNotNull(SuitcaseRules.problem(listOf("maps", "maps"), choices, isLocked = false))
    assertNotNull(SuitcaseRules.problem(listOf("phone"), choices, isLocked = false))
  }

  @Test fun `can't change during a lock`() =
    assertNotNull(SuitcaseRules.problem(listOf("maps"), choices, isLocked = true))
}
