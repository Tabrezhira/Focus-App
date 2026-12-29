// The lock's rules, kept free of Android code so they can be unit tested.
package expo.modules.focuslock

/** A running lock. "Elapsed" is the phone's internal timer, "wall" is its clock. */
data class LockState(
  val id: String,
  val durationMs: Long,
  val startElapsed: Long,
  val endElapsed: Long,
  val endWall: Long,
  val bootCount: Int,
  val allowed: Set<String>,
)

object LockRules {
  /**
   * The blocked app on the screen, or null if the screen may stay open. The last one opened comes first.
   * A call is never covered, even next to a blocked app, so an emergency call always works.
   */
  fun blockedApp(
    onScreen: Set<String>,
    lastShown: String?,
    allowed: Set<String>,
    alwaysOpen: Set<String>,
    calls: Set<String>,
  ): String? {
    if (lastShown in calls) return null
    val blocked = onScreen.filter { it !in allowed && it !in alwaysOpen }
    return blocked.find { it == lastShown } ?: blocked.firstOrNull()
  }

  /**
   * Time left in the lock. The internal timer can't be changed by the user but restarts
   * with the phone, so the clock is only used right after a restart.
   */
  fun remainingMs(lock: LockState, nowElapsed: Long, nowWall: Long, bootCount: Int): Long {
    val left = if (isSameBoot(lock, nowElapsed, bootCount)) lock.endElapsed - nowElapsed else lock.endWall - nowWall
    return left.coerceIn(0, lock.durationMs)
  }

  /** False after a restart. The internal timer is checked too, because the boot count can be updated late. */
  fun isSameBoot(lock: LockState, nowElapsed: Long, bootCount: Int): Boolean =
    bootCount == lock.bootCount && nowElapsed >= lock.startElapsed

  /** Time that has passed during the lock. */
  fun focusedMs(lock: LockState, remainingMs: Long): Long = lock.durationMs - remainingMs

  /** How a lock that lost its service must end, or null if it continues. */
  fun endingAfterStop(remainingMs: Long, forceStopped: Boolean): EndReason? = when {
    forceStopped -> EndReason.INTERRUPTED
    remainingMs == 0L -> EndReason.COMPLETED
    else -> null
  }

  /** A parachute pulled when the time is already up isn't used. */
  fun reasonForParachute(remainingMs: Long): EndReason =
    if (remainingMs == 0L) EndReason.COMPLETED else EndReason.PARACHUTE

  /** Moves a lock onto the current internal timer after a restart. */
  fun reanchor(lock: LockState, nowElapsed: Long, nowWall: Long, bootCount: Int): LockState {
    val left = remainingMs(lock, nowElapsed, nowWall, bootCount)
    return lock.copy(startElapsed = nowElapsed, endElapsed = nowElapsed + left, endWall = nowWall + left, bootCount = bootCount)
  }
}
