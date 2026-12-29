// The Suitcase's rules, kept free of Android code so they can be unit tested.
package expo.modules.focuslock

object SuitcaseRules {
  const val MAX_APPS = 4

  /** Leaves out apps that were uninstalled, or that need no space because they are always open now. */
  fun usable(saved: List<String>, alwaysOpen: Set<String>, isInstalled: (String) -> Boolean): List<String> =
    saved.filter { it !in alwaysOpen && isInstalled(it) }

  /** Why [apps] can't be saved, or null if they can. */
  fun problem(apps: List<String>, choices: Set<String>, isLocked: Boolean): String? = when {
    isLocked -> "The Suitcase can't change during a lock"
    apps.size > MAX_APPS -> "At most $MAX_APPS apps can be packed"
    apps.distinct().size != apps.size -> "An app can be packed only once"
    !choices.containsAll(apps) -> "This app can't be packed"
    else -> null
  }
}
