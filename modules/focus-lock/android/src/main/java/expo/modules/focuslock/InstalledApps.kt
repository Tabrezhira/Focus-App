// The apps that can be packed, and the packed ones.
package expo.modules.focuslock

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.util.Base64
import androidx.core.graphics.drawable.toBitmap
import java.io.ByteArrayOutputStream

class InstalledApps(private val context: Context) {
  private val packages = context.packageManager
  private val prefs = context.getSharedPreferences("suitcase", Context.MODE_PRIVATE)

  /** Apps with an icon on the phone, by name. Leaves out the ones that are always open. */
  fun choices(): Map<String, String> {
    val alwaysOpen = OpenApps(context).alwaysOpen()
    val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    return packages.queryIntentActivities(launcher, 0)
      .filter { it.activityInfo.packageName !in alwaysOpen }
      .distinctBy { it.activityInfo.packageName }
      .associate { it.activityInfo.packageName to it.activityInfo.applicationInfo.loadLabel(packages).toString() }
  }

  /** An app's icon as a picture address that a screen can show directly. */
  fun icon(app: String): String {
    val bytes = ByteArrayOutputStream()
    packages.getApplicationIcon(app).toBitmap(ICON_SIZE, ICON_SIZE).compress(Bitmap.CompressFormat.PNG, 100, bytes)
    return "data:image/png;base64," + Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP)
  }

  /** The apps in a bag, in the order they were packed. */
  fun bag(number: Int): List<String> {
    val saved = prefs.getString(keyOf(number), "").orEmpty().split('\n').filter { it.isNotEmpty() }
    if (saved.isEmpty()) return saved
    // Asks about the packed apps only. Reading every app on the phone is slow, and this runs when a lock starts.
    return BagRules.usable(saved, OpenApps(context).alwaysOpen()) { packages.getLaunchIntentForPackage(it) != null }
  }

  /** The apps in the bag that a lock uses. */
  fun chosenBag(): List<String> = bag(LockStore(context).chosenBag)

  /** Saves the apps in a bag. Returns why it can't, or null if it worked. */
  fun saveBag(number: Int, apps: List<String>): String? {
    val choices = choices().keys // Before the lock below, because it is slow.
    return change(number) { store ->
      val problem = BagRules.problem(apps, choices, isLocked = store.load() != null)
      if (problem == null) {
        prefs.edit().putString(keyOf(number), apps.joinToString("\n")).commit()
        if (number == store.chosenBag) store.rememberBag(number, apps.toSet())
      }
      problem
    }
  }

  /** Chooses the bag that the next lock uses. Returns why it can't, or null if it worked. */
  fun chooseBag(number: Int): String? = change(number) { store ->
    if (store.load() != null) {
      "The bag can't change during a lock"
    } else {
      store.rememberBag(number, bag(number).toSet())
      null
    }
  }

  // One at a time with the start of a lock, so a routine never starts with half a change.
  private fun change(number: Int, change: (LockStore) -> String?): String? {
    if (!BagRules.exists(number)) return "There is no bag $number"
    return synchronized(LockStore::class.java) { change(LockStore(context)) }
  }

  // Bag 1 has the name from before there were 3, so the apps packed then are still in it.
  private fun keyOf(number: Int): String = if (number == 1) "apps" else "apps$number"

  /** Opens an app. Returns false if it can't be opened. */
  fun open(app: String): Boolean {
    val intent = packages.getLaunchIntentForPackage(app) ?: return false
    context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    return true
  }

  /** Opens the phone's keypad. */
  fun openPhone() = context.startActivity(Intent(Intent.ACTION_DIAL).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))

  private companion object {
    const val ICON_SIZE = 144
  }
}
