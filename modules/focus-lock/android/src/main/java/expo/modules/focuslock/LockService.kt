// Runs for as long as a lock does: checks the open app twice a second and covers blocked ones.
package expo.modules.focuslock

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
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

  private val check = object : Runnable {
    override fun run() {
      if (store.remainingMs() == 0L) return finish()
      try {
        coverIfBlocked()
      } catch (e: RuntimeException) {
        // A permission may have been turned off. Keep going, so the lock recovers if it is turned back on.
        Log.w(TAG, "Check failed", e)
      }
      handler.postDelayed(this, CHECK_EVERY_MS)
    }
  }

  override fun onCreate() {
    super.onCreate()
    store = LockStore(this)
    openApps = OpenApps(this)
    cover = BlockedCover(this)
    alwaysOpen = openApps.alwaysOpen()
    calls = openApps.calls()
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    store.reanchorAfterRestart()
    startAsForeground()
    store.countServiceStart()
    handler.removeCallbacks(check)
    handler.post(check)
    return START_STICKY
  }

  override fun onDestroy() {
    handler.removeCallbacks(check)
    cover.hide()
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun coverIfBlocked() {
    if (!getSystemService(PowerManager::class.java).isInteractive) {
      lastCheckWithScreenOn = 0
      return
    }
    val now = SystemClock.elapsedRealtime()
    if (lastCheckWithScreenOn > 0) store.recordGap(now - lastCheckWithScreenOn)
    lastCheckWithScreenOn = now

    val allowed = store.load()?.allowed.orEmpty()
    val screen = openApps.read()
    if (!LockRules.isBlocked(screen.visible(), screen.lastShown, allowed, alwaysOpen, calls)) return cover.hide()
    if (cover.isShown) return
    cover.show(endTimeText())
    store.countBlock()
  }

  private fun finish() {
    store.clear()
    cover.hide()
    stopForeground(STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  private fun endTimeText(): String =
    DateFormat.getTimeFormat(this).format(Date(System.currentTimeMillis() + store.remainingMs()))

  private fun startAsForeground() {
    val channel = NotificationChannel(CHANNEL, "Running lock", NotificationManager.IMPORTANCE_LOW)
    getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
    val openApp = packageManager.getLaunchIntentForPackage(packageName)?.let {
      PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_IMMUTABLE)
    }
    val notification = Notification.Builder(this, CHANNEL)
      .setSmallIcon(android.R.drawable.ic_lock_lock)
      .setContentTitle("Phone locked")
      .setContentText("Until ${endTimeText()}")
      .setContentIntent(openApp)
      .setOngoing(true)
      .build()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(NOTIFICATION, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(NOTIFICATION, notification)
    }
  }

  companion object {
    private const val TAG = "FocusLock"
    private const val CHANNEL = "lock"
    private const val NOTIFICATION = 1
    private const val CHECK_EVERY_MS = 500L

    /** Starts the service, or wakes it so it notices a change. */
    fun start(context: Context) {
      context.startForegroundService(Intent(context, LockService::class.java))
    }
  }
}
