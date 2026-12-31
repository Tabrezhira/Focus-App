package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class BagRulesTest {
  private val choices = setOf("maps", "music", "notes", "chat", "video", "books", "radio")

  @Test fun `an uninstalled app leaves the bag and the order stays`() =
    assertEquals(listOf("music", "maps"), BagRules.usable(listOf("music", "gone", "maps"), emptySet()) { it in choices })

  @Test fun `an app that became always open leaves the bag`() =
    assertEquals(listOf("maps"), BagRules.usable(listOf("chat", "maps"), alwaysOpen = setOf("chat")) { it in choices })

  @Test fun `accepts up to 6 apps, or none`() {
    assertNull(BagRules.problem(choices.take(6), choices, isLocked = false))
    assertNull(BagRules.problem(emptyList(), choices, isLocked = false))
  }

  @Test fun `refuses a seventh app, a double app and an app that isn't in the list`() {
    assertNotNull(BagRules.problem(choices.toList(), choices, isLocked = false))
    assertNotNull(BagRules.problem(listOf("maps", "maps"), choices, isLocked = false))
    assertNotNull(BagRules.problem(listOf("phone"), choices, isLocked = false))
  }

  @Test fun `can't change during a lock`() =
    assertNotNull(BagRules.problem(listOf("maps"), choices, isLocked = true))

  @Test fun `there are 3 bags`() =
    assertEquals(listOf(false, true, true, true, false), (0..4).map(BagRules::exists))
}
