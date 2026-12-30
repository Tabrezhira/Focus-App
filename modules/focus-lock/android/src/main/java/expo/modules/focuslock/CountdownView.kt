// The time left in the lock, counting down every second while it can be seen.
package expo.modules.focuslock

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Typeface
import android.view.Gravity
import android.view.View
import android.widget.TextView

/** [describe] turns the spoken time left into what a screen reader says. */
@SuppressLint("ViewConstructor", "AppCompatCustomView") // Only made in code, over other apps.
class CountdownView(
  context: Context,
  private val remainingMs: () -> Long,
  private val describe: (String) -> String = { it },
) : TextView(context) {
  private var canBeSeen = false
  private var isScreenOn = true
  private val tick = Runnable { withoutCrash(::count) }

  init {
    gravity = Gravity.CENTER
    maxLines = 1
    setTextColor(OverlayStyle.TEXT)
    setTypeface(OverlayStyle(context).numberFont, Typeface.BOLD)
    showTime(remainingMs())
  }

  override fun onVisibilityAggregated(isVisible: Boolean) {
    super.onVisibilityAggregated(isVisible)
    canBeSeen = isVisible
    count()
  }

  override fun onScreenStateChanged(screenState: Int) {
    super.onScreenStateChanged(screenState)
    isScreenOn = screenState == View.SCREEN_STATE_ON
    count()
  }

  override fun onDetachedFromWindow() {
    removeCallbacks(tick)
    super.onDetachedFromWindow()
  }

  private fun count() {
    removeCallbacks(tick)
    if (!canBeSeen || !isScreenOn) return
    val left = remainingMs()
    showTime(left)
    if (left > 0) postDelayed(tick, TimerRules.untilNextText(left))
  }

  private fun showTime(left: Long) {
    text = TimerRules.text(left)
    // In minutes, so a screen reader isn't told about a change every second.
    val spoken = describe(TimerRules.spoken(left))
    if (contentDescription != spoken) contentDescription = spoken
  }
}
