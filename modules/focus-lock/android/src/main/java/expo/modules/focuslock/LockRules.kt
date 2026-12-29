// The lock's rules, kept free of Android code so they can be unit tested.
package expo.modules.focuslock

/** A running lock. "Elapsed" is the phone's internal timer, "wall" is its clock. */
data class LockState(
  val durationMs: Long,
  val endElapsed: Long,
  val endWall: Long,
  val bootCount: Int,
  val allowed: Set<String>,
)

object LockRules {
  /** True if [openApp] must be covered. An unknown app is left alone. */
  fun isBlocked(openApp: String?, allowed: Set<String>, alwaysOpen: Set<String>): Boolean =
    openApp != null && openApp !in allowed && openApp !in alwaysOpen

  /**
   * Time left in the lock. The internal timer can't be changed by the user but restarts
   * with the phone, so the clock is only used right after a restart.
   */
  fun remainingMs(lock: LockState, nowElapsed: Long, nowWall: Long, bootCount: Int): Long {
    val left = if (bootCount == lock.bootCount) lock.endElapsed - nowElapsed else lock.endWall - nowWall
    return left.coerceIn(0, lock.durationMs)
  }

  /** Moves a lock onto the current internal timer after a restart. */
  fun reanchor(lock: LockState, nowElapsed: Long, nowWall: Long, bootCount: Int): LockState {
    val left = remainingMs(lock, nowElapsed, nowWall, bootCount)
    return lock.copy(endElapsed = nowElapsed + left, endWall = nowWall + left, bootCount = bootCount)
  }
}
