// The small countdown on top of other apps during a lock. It can be dragged, and a tap opens the Lock screen.
package expo.modules.focuslock

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.graphics.Point
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.provider.Settings
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.WindowInsets
import android.view.WindowManager
import kotlin.math.abs

class FloatingTimer(service: Context, private val store: LockStore) {
  private val context = overlayContext(service)
  private val windows = context.getSystemService(WindowManager::class.java)
  private val style = OverlayStyle(context)
  private var view: View? = null
  private var params = WindowManager.LayoutParams()
  private var spot = store.timerPlace
  private var isDragging = false

  /** Shows the timer, or moves it back onto the screen after the phone was turned. Called at every check. */
  fun show() {
    if (!Settings.canDrawOverlays(context)) return hide()
    if (isDragging) return
    val shown = view
    if (shown == null) {
      val timer = timer()
      params = windowParams()
      place(timer)
      windows.addView(timer, params)
      view = timer
    } else if (place(shown)) {
      windows.updateViewLayout(shown, params)
    }
  }

  /** Removes the timer. */
  fun hide() {
    // Android may already have removed it, if the permission was turned off.
    view?.let { runCatching { windows.removeViewImmediate(it) } }
    view = null
    endDrag()
  }

  private fun timer(): View = CountdownView(context, store::partRemainingMs) { "$it. Open Focus App" }.apply {
    textSize = 16f
    minHeight = style.dp(48)
    setPadding(style.dp(14), style.dp(6), style.dp(16), style.dp(6))
    val dot = GradientDrawable().apply {
      shape = GradientDrawable.OVAL
      setColor(OverlayStyle.ACCENT)
      setSize(style.dp(8), style.dp(8))
    }
    // Not "relative", because that only counts in the size once the timer is on the screen.
    setCompoundDrawablesWithIntrinsicBounds(dot, null, null, null)
    compoundDrawablePadding = style.dp(8)
    background = GradientDrawable().apply {
      cornerRadius = style.dp(100).toFloat()
      setColor(OverlayStyle.BACKGROUND)
      setStroke(style.dp(1), OverlayStyle.MUTED)
    }
    style.markAsButton(this)
    setOnClickListener { withoutCrash(::openApp) }
    followFinger(this)
  }

  private fun windowParams() = WindowManager.LayoutParams(
    WRAP_CONTENT,
    WRAP_CONTENT,
    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE, // Typing and touches next to it go to the app below.
    PixelFormat.TRANSLUCENT,
  ).apply {
    windowAnimations = R.style.FocusLockOverlay
    gravity = Gravity.TOP or Gravity.LEFT
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      // Counts from the same edges as room(), also while an app hides the phone's bars.
      layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
      fitInsetsTypes = BARS
      isFitInsetsIgnoringVisibility = true
    }
  }

  /** Puts [timer] at its saved place. Returns true if that is not where it was. */
  private fun place(timer: View): Boolean {
    val room = room(timer)
    val (across, down) = spot
    val x = TimerRules.position(across, room.x) + style.dp(EDGE)
    val y = TimerRules.position(down, room.y) + style.dp(EDGE)
    if (params.x == x && params.y == y) return false
    params.x = x
    params.y = y
    return true
  }

  /** How far the timer can move without leaving the screen or going below the phone's bars and camera. */
  private fun room(timer: View): Point {
    timer.measure(View.MeasureSpec.UNSPECIFIED, View.MeasureSpec.UNSPECIFIED)
    val screen = Point()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      val metrics = windows.currentWindowMetrics
      val bars = metrics.windowInsets.getInsetsIgnoringVisibility(BARS)
      screen.set(metrics.bounds.width() - bars.left - bars.right, metrics.bounds.height() - bars.top - bars.bottom)
    } else {
      @Suppress("DEPRECATION") windows.defaultDisplay.getSize(screen)
    }
    val edges = 2 * style.dp(EDGE)
    return Point(screen.x - timer.measuredWidth - edges, screen.y - timer.measuredHeight - edges)
  }

  @SuppressLint("ClickableViewAccessibility") // A tap still goes through performClick.
  private fun followFinger(timer: View) {
    val slop = ViewConfiguration.get(context).scaledTouchSlop
    var finger = 0f to 0f
    var start = 0 to 0
    fun follow(event: MotionEvent) {
      val across = event.rawX - finger.first
      val down = event.rawY - finger.second
      when (event.actionMasked) {
        MotionEvent.ACTION_DOWN -> {
          finger = event.rawX to event.rawY
          start = params.x to params.y
        }
        MotionEvent.ACTION_MOVE -> {
          if (abs(across) > slop || abs(down) > slop) isDragging = true
          if (isDragging) moveTo(timer, start.first + across.toInt(), start.second + down.toInt())
        }
        MotionEvent.ACTION_UP -> if (isDragging) endDrag() else timer.performClick()
        MotionEvent.ACTION_CANCEL -> endDrag()
      }
    }
    timer.setOnTouchListener { _, event ->
      withoutCrash { follow(event) }
      true
    }
  }

  /** Remembers where the timer was put. */
  private fun endDrag() {
    if (isDragging) store.timerPlace = spot
    isDragging = false
  }

  /** Moves the timer as far as the screen allows. */
  private fun moveTo(timer: View, x: Int, y: Int) {
    val room = room(timer)
    spot = TimerRules.fraction(x - style.dp(EDGE), room.x) to TimerRules.fraction(y - style.dp(EDGE), room.y)
    if (place(timer) && timer.isAttachedToWindow) windows.updateViewLayout(timer, params)
  }

  private fun openApp() {
    val app = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
    context.startActivity(app.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
  }

  private companion object {
    const val EDGE = 8
    val BARS = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout()
    } else {
      0
    }
  }
}
