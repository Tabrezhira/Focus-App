// Gives the user 1 minute to turn a permission back on during a lock. No Android code.
package expo.modules.focuslock

class PermissionLimit {
  enum class State { OK, WARN, TOO_LATE }

  private var offSince: Long? = null

  /** Call on every check, with the phone's internal timer. */
  fun check(allOn: Boolean, nowElapsed: Long): State {
    if (allOn) {
      offSince = null
      return State.OK
    }
    val since = offSince ?: nowElapsed.also { offSince = it }
    return if (nowElapsed - since >= LIMIT_MS) State.TOO_LATE else State.WARN
  }

  private companion object {
    const val LIMIT_MS = 60_000L
  }
}
