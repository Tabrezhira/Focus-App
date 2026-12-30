package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class TimerRulesTest {
  private val hiddenIn = setOf("focus", "phone", "settings")

  @Test fun `shows on packed apps, home and Clock`() {
    for (app in listOf("notes", "home", "clock")) assertTrue(TimerRules.mayShow(setOf(app), hiddenIn))
  }

  @Test fun `hides in Focus App, calls and phone Settings`() {
    for (app in hiddenIn) assertFalse(TimerRules.mayShow(setOf(app), hiddenIn))
  }

  @Test fun `hides in split screen if one app hides it`() {
    assertFalse(TimerRules.mayShow(setOf("notes", "phone"), hiddenIn))
  }

  @Test fun `hides while the app on screen is unknown`() {
    assertFalse(TimerRules.mayShow(emptySet(), hiddenIn))
  }

  // The same examples as in tests/lock-status.test.ts, so both screens show the same.
  @Test fun `shows the same text as the Lock screen`() {
    assertEquals("25:00", TimerRules.text(25 * 60_000L))
    assertEquals("24:59", TimerRules.text(25 * 60_000L - 1_000))
    assertEquals("0:01", TimerRules.text(1))
    assertEquals("0:00", TimerRules.text(0))
    assertEquals("180:00", TimerRules.text(180 * 60_000L))
    assertEquals("3:00:01", TimerRules.text(180 * 60_000L + 1_000))
    assertEquals("11:05:09", TimerRules.text((11 * 3600 + 5 * 60 + 9) * 1_000L))
  }

  @Test fun `says the time left in minutes`() {
    assertEquals("25 minutes left", TimerRules.spoken(24 * 60_000L + 1))
    assertEquals("1 minute left", TimerRules.spoken(30_000))
    assertEquals("0 minutes left", TimerRules.spoken(0))
    assertEquals("4 hours 50 minutes left", TimerRules.spoken(290 * 60_000L))
    assertEquals("5 hours left", TimerRules.spoken(300 * 60_000L))
  }

  @Test fun `waits until the text changes`() {
    assertEquals(500, TimerRules.untilNextText(24_500))
    assertEquals(1_000, TimerRules.untilNextText(24_000))
    assertEquals(1, TimerRules.untilNextText(24_001))
  }

  @Test fun `keeps its place when the screen turns`() {
    val place = TimerRules.fraction(position = 400, room = 800)
    assertEquals(400, TimerRules.position(place, room = 800))
    assertEquals(900, TimerRules.position(place, room = 1_800))
  }

  @Test fun `always stays on the screen`() {
    assertEquals(800, TimerRules.position(TimerRules.fraction(position = 5_000, room = 800), room = 800))
    assertEquals(0, TimerRules.position(TimerRules.fraction(position = -50, room = 800), room = 800))
    // A timer wider than the screen starts at the edge.
    assertEquals(0, TimerRules.position(TimerRules.fraction(position = 10, room = -5), room = -5))
  }
}
