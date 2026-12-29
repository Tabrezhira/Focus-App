// Keeps track of every app on screen, so split screen can't hide a blocked app. No Android code.
package expo.modules.focuslock

class ScreenApps {
  // App pages on screen now, as app and page name.
  private val pages = linkedSetOf<Pair<String, String>>()

  /** The app that came to the screen last. */
  var lastShown: String? = null
    private set

  /** A page of an app came to the screen. */
  fun shown(app: String, page: String) {
    pages.add(app to page)
    lastShown = app
  }

  /** A page of an app left the screen. */
  fun hidden(app: String, page: String) {
    pages.remove(app to page)
  }

  /** Apps on screen. Falls back to the last app, because there can be a short gap between two reports. */
  fun visible(): Set<String> =
    if (pages.isEmpty()) setOfNotNull(lastShown) else pages.mapTo(mutableSetOf()) { it.first }
}
