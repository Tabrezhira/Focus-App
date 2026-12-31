// Colors, fonts and sizes of what is drawn over other apps: the page over a blocked app and the floating timer.
package expo.modules.focuslock

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.hardware.display.DisplayManager
import android.os.Build
import android.util.Log
import android.view.Display
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Button
import androidx.core.content.res.ResourcesCompat

/** A context that knows how the screen is turned now. The service's own one may follow Focus App, which stays upright. */
fun overlayContext(context: Context): Context {
  if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return context
  return try {
    val display = context.getSystemService(DisplayManager::class.java).getDisplay(Display.DEFAULT_DISPLAY)
    context.createDisplayContext(display)
      .createWindowContext(WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY, null)
  } catch (e: RuntimeException) {
    // The timer may then be a little off after turning the phone, but the lock must always start.
    Log.w("FocusLock", "The screen's own context can't be used", e)
    context
  }
}

/** Runs [action], which only affects what is shown. A failure is logged and never stops the service that blocks apps. */
fun withoutCrash(action: () -> Unit) {
  try {
    action()
  } catch (e: RuntimeException) {
    Log.w("FocusLock", "The time left can't be shown", e)
  }
}

class OverlayStyle(private val context: Context) {
  val textFont: Typeface? get() = font("xml_space_grotesk")
  val numberFont: Typeface? get() = font("xml_jet_brains_mono")

  fun dp(size: Int): Int = (size * context.resources.displayMetrics.density).toInt()

  /** Makes a screen reader call [view] a button. */
  fun markAsButton(view: View) {
    view.accessibilityDelegate = object : View.AccessibilityDelegate() {
      override fun onInitializeAccessibilityNodeInfo(host: View, info: AccessibilityNodeInfo) {
        super.onInitializeAccessibilityNodeInfo(host, info)
        info.className = Button::class.java.name
      }
    }
  }

  // The app's fonts belong to the app, not to this module, so they are found by name.
  private fun font(name: String): Typeface? {
    val id = context.resources.getIdentifier(name, "font", context.packageName)
    return if (id == 0) null else runCatching { ResourcesCompat.getFont(context, id) }.getOrNull()
  }

  companion object {
    // The black colors from ui-theme/theme.json. A test compares them.
    val BACKGROUND = Color.parseColor("#000000")
    val TEXT = Color.parseColor("#FFFFFF")
    val MUTED = Color.parseColor("#9A928B")
    val ACCENT = Color.parseColor("#FF4D00")
    val ON_ACCENT = Color.parseColor("#121212")
  }
}
