// The page that covers a blocked app. Drawn over other apps, so it uses plain Android views.
package expo.modules.focuslock

import android.content.Context
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.WindowManager
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.res.ResourcesCompat

class BlockedCover(private val context: Context) {
  private val windows = context.getSystemService(WindowManager::class.java)
  private var view: View? = null

  /** The app that is covered now, or null. */
  var app: String? = null
    private set

  /** Covers the screen with the app's icon and name, and the time the lock ends. */
  fun show(app: String, untilText: String) {
    hide()
    val page = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL
      setBackgroundColor(BACKGROUND)
      setPadding(dp(24), dp(24), dp(24), dp(24))
      addView(message(app, untilText), LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
      addView(closeButton(), LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))
    }
    val params = WindowManager.LayoutParams(
      MATCH_PARENT,
      MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.OPAQUE,
    )
    windows.addView(page, params)
    view = page
    this.app = app
  }

  /** Removes the page. */
  fun hide() {
    // Android may already have removed it, if the permission was turned off.
    view?.takeIf { it.isAttachedToWindow }?.let(windows::removeViewImmediate)
    view = null
    app = null
  }

  private fun message(app: String, untilText: String) = LinearLayout(context).apply {
    orientation = LinearLayout.VERTICAL
    gravity = Gravity.CENTER
    // The app may have been uninstalled a moment ago. Then the page has no icon and a general name.
    val info = runCatching { context.packageManager.getApplicationInfo(app, 0) }.getOrNull()
    if (info != null) {
      val icon = ImageView(context).apply { setImageDrawable(info.loadIcon(context.packageManager)) }
      addView(icon, LinearLayout.LayoutParams(dp(88), dp(88)).apply { bottomMargin = dp(24) })
    }
    val name = info?.loadLabel(context.packageManager) ?: "This app"
    addView(text("$name is locked", 24f, TEXT, "xml_space_grotesk", Typeface.BOLD))
    addView(text("You're focusing until $untilText.", 16f, MUTED, "xml_space_grotesk", Typeface.NORMAL))
  }

  private fun closeButton() = text("Close", 16f, ON_ACCENT, "xml_jet_brains_mono", Typeface.BOLD).apply {
    val shape = GradientDrawable().apply {
      cornerRadius = dp(12).toFloat()
      setColor(ACCENT)
    }
    background = RippleDrawable(ColorStateList.valueOf(Color.argb(60, 0, 0, 0)), shape, null)
    minHeight = dp(54)
    isClickable = true
    isFocusable = true
    setOnClickListener { goHome() }
    // So that a screen reader calls it a button.
    accessibilityDelegate = object : View.AccessibilityDelegate() {
      override fun onInitializeAccessibilityNodeInfo(host: View, info: AccessibilityNodeInfo) {
        super.onInitializeAccessibilityNodeInfo(host, info)
        info.className = Button::class.java.name
      }
    }
  }

  private fun goHome() {
    val home = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    context.startActivity(home)
  }

  private fun text(message: String, size: Float, color: Int, font: String, style: Int) = TextView(context).apply {
    text = message
    textSize = size
    gravity = Gravity.CENTER
    setTextColor(color)
    setTypeface(font(font), style)
    setPadding(dp(8), dp(6), dp(8), dp(6))
  }

  // The app's fonts belong to the app, not to this module, so they are found by name.
  private fun font(name: String): Typeface? {
    val id = context.resources.getIdentifier(name, "font", context.packageName)
    return if (id == 0) null else runCatching { ResourcesCompat.getFont(context, id) }.getOrNull()
  }

  private fun dp(size: Int): Int = (size * context.resources.displayMetrics.density).toInt()

  private companion object {
    // The dark theme from ui-theme/theme.json.
    val BACKGROUND = Color.parseColor("#0E0E0E")
    val TEXT = Color.parseColor("#F4F4F2")
    val MUTED = Color.parseColor("#8E8E93")
    val ACCENT = Color.parseColor("#FF4D00")
    val ON_ACCENT = Color.parseColor("#121212")
  }
}
