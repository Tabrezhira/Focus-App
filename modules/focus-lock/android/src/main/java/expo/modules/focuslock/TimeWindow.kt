// Android's own clock window, for choosing when a routine starts and ends.
package expo.modules.focuslock

import android.app.Activity
import android.app.TimePickerDialog
import java.time.LocalTime

/** Only one is open at a time. Everything here runs on the main thread. */
class TimeWindow {
  private var open: TimePickerDialog? = null

  /** Shows 24 hours. Calls [onDone] once, with null if the window was closed without choosing. */
  fun show(activity: Activity, title: String, time: LocalTime, onDone: (LocalTime?) -> Unit) {
    close()
    var chosen: LocalTime? = null
    val window = TimePickerDialog(
      activity,
      { _, hour, minute -> chosen = LocalTime.of(hour, minute) },
      time.hour,
      time.minute,
      true,
    )
    window.setTitle(title)
    // Always called last: after OK, Cancel, the back button and close().
    window.setOnDismissListener {
      if (open === window) open = null
      onDone(chosen)
    }
    open = window
    window.show()
  }

  fun close() {
    open?.dismiss()
  }
}
