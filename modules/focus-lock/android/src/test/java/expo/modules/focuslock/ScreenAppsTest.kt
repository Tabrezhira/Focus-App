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

  @Test fun `nothing is on screen after a restart`() {
    screen.shown("video", "Main")
    screen.clear()
    assertEquals(emptySet<String>(), screen.visible())
    screen.shown("home", "Launcher")
    assertEquals(setOf("home"), screen.visible())
  }

  @Test fun `reads everything since the last check, however long ago`() {
    val hour = 3_600_000L
    assertEquals(9 * hour, ScreenApps.readFrom(lastRead = null, now = 10 * hour))
    assertEquals(9 * hour - 10_000, ScreenApps.readFrom(lastRead = 9 * hour, now = 10 * hour))
  }

  @Test fun `a clock set back doesn't skip events`() =
    assertEquals(490_000L, ScreenApps.readFrom(lastRead = 9_000_000, now = 500_000))

  @Test fun `nothing is on screen before the first event`() = assertEquals(emptySet<String>(), screen.visible())
}
