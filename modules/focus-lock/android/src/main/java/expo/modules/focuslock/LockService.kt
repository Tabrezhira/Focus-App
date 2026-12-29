// Runs for as long as a lock does: checks the open app twice a second and covers blocked ones.
package expo.modules.focuslock

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.os.UserManager
import android.text.format.DateFormat
import android.util.Log
import java.util.Date

class LockService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private lateinit var store: LockStore
  private lateinit var openApps: OpenApps
  private lateinit var cover: BlockedCover
  private var alwaysOpen = emptySet<String>()
  private var calls = emptySet<String>()
  private var lastCheckWithScreenOn = 0L
  private var lastSaved = 0L
  private val permissionLimit = PermissionLimit()
  private lateinit var permissions: Permissions
  private lateinit var notifications: LockNotifications

  private val check = object : Runnable {
    override fun run() {
      val lock = store.load() ?: return finish()
      if (store.remainingMs() == 0L) return finish(lock.id, EndReason.COMPLETED)
      if (!permissionsInTime()) return finish(lock.id, EndReason.INTERRUPTED)
      try {
        coverIfBlocked(lock)
      } catch (e: RuntimeException) {
        // A permission may have just been turned off. Keep going, so the lock recovers if it is turned back on.
        Log.w(TAG, "Check failed", e)
      }
      handler.postDelayed(this, CHECK_EVERY_MS)
    }
  }

  override fun onCreate() {
    super.onCreate()
    isRunning = true
    permissions = Permissions(this)
    notifications = LockNotifications(this)
    store = LockStore(this)
    openApps = OpenApps(this)
    cover = BlockedCover(this)
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    store.reanchorAfterRestart()
    LockKeeper.mark(this, store.load()?.id)
    startAsForeground()
    store.countServiceStart()
    handler.removeCallbacks(check)
    handler.post(check)
    return START_STICKY
  }

  override fun onDestroy() {
    handler.removeCallbacks(check)
    cover.hide()
    isRunning = false
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  /** Warns while a permission is off. Returns false once the minute to turn it back on is over. */
  private fun permissionsInTime(): Boolean {
    val missing = permissions.missingForBlocking()
    when (permissionLimit.check(missing == null, SystemClock.elapsedRealtime())) {
      PermissionLimit.State.OK -> notifications.hideWarning()
      PermissionLimit.State.WARN -> {
        // Android removes the cover by itself, so forget it. It is shown again once the permission is back.
        if (missing == Permissions.OVERLAY) cover.hide()
        missing?.let(notifications::warn)
      }
      PermissionLimit.State.TOO_LATE -> return false
    }
    return true
  }

  /**
   * Reads the apps that are always open. Before the first unlock after a restart, Android hides most apps,
   * home and Phone included, so this waits for it. Nothing can be opened until then anyway.
   */
  private fun knowsAlwaysOpen(): Boolean {
    if (alwaysOpen.isNotEmpty()) return true
    if (!getSystemService(UserManager::class.java).isUserUnlocked) return false
    calls = openApps.calls()
    alwaysOpen = openApps.alwaysOpen()
    startAsForeground() // Again, so that tapping the notification opens the app.
    return true
  }

  private fun coverIfBlocked(lock: LockState) {
    if (!knowsAlwaysOpen()) return
    if (!getSystemService(PowerManager::class.java).isInteractive) {
      lastCheckWithScreenOn = 0
      return
    }
    val now = SystemClock.elapsedRealtime()
    if (lastCheckWithScreenOn > 0) store.recordGap(now - lastCheckWithScreenOn)
    lastCheckWithScreenOn = now
    if (now - lastSaved >= SAVE_EVERY_MS) {
      store.lastFocusedMs = LockRules.focusedMs(lock, store.remainingMs())
      lastSaved = now
    }

    val screen = openApps.read()
    val app = LockRules.blockedApp(screen.visible(), screen.lastShown, lock.allowed, alwaysOpen, calls)
      ?: return cover.hide()
    if (cover.app == app) return
    cover.show(app, endTimeText())
    store.countBlock()
  }

  private fun finish(id: String, reason: EndReason) {
    if (store.end(id, reason) && reason == EndReason.COMPLETED) notifications.showCompleted()
    finish()
  }

  private fun finish() {
    LockKeeper.mark(this, null)
    notifications.hideWarning()
    cover.hide()
    stopForeground(STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  private fun endTimeText(): String =
    DateFormat.getTimeFormat(this).format(Date(System.currentTimeMillis() + store.remainingMs()))

  private fun startAsForeground() {
    val notification = notifications.running(endTimeText())
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(LockNotifications.RUNNING, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(LockNotifications.RUNNING, notification)
    }
  }

  companion object {
    private const val TAG = "FocusLock"
    private const val CHECK_EVERY_MS = 500L
    private const val SAVE_EVERY_MS = 10_000L

    /** True while the service is alive in this process. */
    @Volatile var isRunning = false
      private set

    /** Starts the service, or wakes it so it notices a change. */
    fun start(context: Context) {
      context.startForegroundService(Intent(context, LockService::class.java))
    }
  }
}
