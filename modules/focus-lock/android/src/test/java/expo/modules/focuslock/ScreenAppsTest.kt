package expo.modules.focuslock

import org.junit.Assert.assertEquals
import org.junit.Test

class ScreenAppsTest {
  private val screen = ScreenApps()

  @Test fun `both apps in split screen are on screen`() {
    screen.shown("video", "Main")
    screen.shown("focus", "Main")
    assertEquals(setOf("video", "focus"), screen.visible())
    assertEquals("focus", screen.lastShown)
  }

  @Test fun `an app that was left is no longer on screen`() {
    screen.shown("video", "Main")
    screen.hidden("video", "Main")
    screen.shown("home", "Launcher")
    assertEquals(setOf("home"), screen.visible())
  }

  @Test fun `moving between two pages of one app keeps it on screen`() {
    screen.shown("video", "Main")
    screen.shown("video", "Player")
    screen.hidden("video", "Main")
    assertEquals(setOf("video"), screen.visible())
  }

  @Test fun `uses the last app while nothing is reported on screen`() {
    screen.shown("video", "Main")
    screen.hidden("video", "Main")
    assertEquals(setOf("video"), screen.visible())
  }

  @Test fun `reading the same events twice changes nothing`() {
    repeat(2) {
      screen.shown("video", "Main")
      screen.hidden("video", "Main")
      screen.shown("home", "Launcher")
    }
    assertEquals(setOf("home"), screen.visible())
  }

  @Test fun `nothing is on screen before the first event`() = assertEquals(emptySet<String>(), screen.visible())
}
