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
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

class BlockedCover(private val context: Context, private val remainingMs: () -> Long) {
  private val style = OverlayStyle(context)
  private val screen by lazy { overlayContext(context) }
  private val windows = context.getSystemService(WindowManager::class.java)
  private var view: View? = null

  /** The app that is covered now, or null. */
  var app: String? = null
    private set

  /** Covers the screen with the app's icon and name, the time left and the time the lock ends. */
  fun show(app: String, untilText: String) {
    hide()
    val page = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL
      setBackgroundColor(OverlayStyle.BACKGROUND)
      setPadding(dp(24), dp(24), dp(24), dp(24))
      // Scrolls if it doesn't fit, for example with very large text on a phone that is turned sideways.
      val scroll = ScrollView(context).apply {
        isFillViewport = true
        addView(message(app, untilText))
      }
      addView(scroll, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
      addView(closeButton(), LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))
    }
    val params = WindowManager.LayoutParams(
      MATCH_PARENT,
      MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.OPAQUE,
    ).apply { windowAnimations = R.style.FocusLockOverlay }
    windows.addView(page, params)
    view = page
    this.app = app
  }

  /** Removes the page. Android fades it out afterwards, when it can't be touched any more. */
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
    // On a phone that is turned sideways the time needs the space.
    if (info != null && screen.resources.configuration.screenHeightDp >= HEIGHT_FOR_ICON_DP) {
      val icon = ImageView(context).apply { setImageDrawable(info.loadIcon(context.packageManager)) }
      addView(icon, LinearLayout.LayoutParams(dp(88), dp(88)).apply { bottomMargin = dp(24) })
    }
    val name = info?.loadLabel(context.packageManager) ?: "This app"
    addView(text("$name is locked", 24f, OverlayStyle.TEXT, style.textFont, Typeface.BOLD))
    addView(CountdownView(context, remainingMs).apply {
      textSize = 40f
      setPadding(0, dp(12), 0, dp(8))
    })
    addView(text("You're focusing until $untilText.", 16f, OverlayStyle.MUTED, style.textFont, Typeface.NORMAL))
  }

  private fun closeButton() = text("Close", 16f, OverlayStyle.ON_ACCENT, style.textFont, Typeface.BOLD).apply {
    val shape = GradientDrawable().apply {
      cornerRadius = dp(16).toFloat()
      setColor(OverlayStyle.ACCENT)
    }
    background = RippleDrawable(ColorStateList.valueOf(Color.argb(60, 0, 0, 0)), shape, null)
    minHeight = dp(54)
    isClickable = true
    isFocusable = true
    setOnClickListener { goHome() }
    style.markAsButton(this)
  }

  private fun goHome() {
    val home = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    context.startActivity(home)
  }

  private fun text(message: String, size: Float, color: Int, font: Typeface?, weight: Int) = TextView(context).apply {
    text = message
    textSize = size
    gravity = Gravity.CENTER
    setTextColor(color)
    setTypeface(font, weight)
    setPadding(dp(8), dp(6), dp(8), dp(6))
  }

  private fun dp(size: Int): Int = style.dp(size)

  private companion object {
    const val HEIGHT_FOR_ICON_DP = 480
  }
}
