// Colors, fonts and sizes of what is drawn over other apps: the page over a blocked app and the floating timer.
package expo.modules.focuslock

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.view.View
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Button
import androidx.core.content.res.ResourcesCompat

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
    // The dark theme from ui-theme/theme.json.
    val BACKGROUND = Color.parseColor("#0E0E0E")
    val TEXT = Color.parseColor("#F4F4F2")
    val MUTED = Color.parseColor("#8E8E93")
    val ACCENT = Color.parseColor("#FF4D00")
    val ON_ACCENT = Color.parseColor("#121212")
  }
}
