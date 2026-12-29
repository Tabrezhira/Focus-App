// The page that covers a blocked app. Drawn over other apps, so it uses plain Android views.
package expo.modules.focuslock

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class BlockedCover(private val context: Context) {
  private val windows = context.getSystemService(WindowManager::class.java)
  private var view: LinearLayout? = null

  val isShown get() = view != null

  /** Covers the screen with a message that says when the lock ends. */
  fun show(untilText: String) {
    if (isShown) return
    val page = LinearLayout(context).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setBackgroundColor(Color.parseColor("#0E0E0E"))
      addView(text("This app is locked", 24f, "#F4F4F2"))
      addView(text("You're focusing until $untilText.", 16f, "#8E8E93"))
      addView(
        Button(context).apply {
          text = "Close"
          setOnClickListener { goHome() }
        },
      )
    }
    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
      WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.OPAQUE,
    )
    windows.addView(page, params)
    view = page
  }

  /** Removes the page. */
  fun hide() {
    // Android may already have removed it, if the permission was turned off.
    view?.takeIf { it.isAttachedToWindow }?.let(windows::removeViewImmediate)
    view = null
  }

  private fun goHome() {
    val home = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    context.startActivity(home)
  }

  private fun text(message: String, size: Float, color: String) = TextView(context).apply {
    text = message
    textSize = size
    gravity = Gravity.CENTER
    setTextColor(Color.parseColor(color))
    setPadding(48, 16, 48, 32)
  }
}
