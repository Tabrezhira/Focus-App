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

  /** Packed apps, in the order they were packed. */
  fun suitcase(): List<String> {
    val saved = prefs.getString("apps", "").orEmpty().split('\n').filter { it.isNotEmpty() }
    if (saved.isEmpty()) return saved
    // Asks about the packed apps only. Reading every app on the phone is slow, and this runs when a lock starts.
    return SuitcaseRules.usable(saved, OpenApps(context).alwaysOpen()) { packages.getLaunchIntentForPackage(it) != null }
  }

  /** Saves the packed apps. Returns why it can't, or null if it worked. */
  fun saveSuitcase(apps: List<String>, isLocked: Boolean): String? {
    val problem = SuitcaseRules.problem(apps, choices().keys, isLocked)
    if (problem == null) {
      prefs.edit().putString("apps", apps.joinToString("\n")).commit()
      LockStore(context).lastSuitcase = apps.toSet()
    }
    return problem
  }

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
