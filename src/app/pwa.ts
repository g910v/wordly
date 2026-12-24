const checkInterval = 5 * 60 * 1000

export function startPwaUpdates() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  const scope = import.meta.env.BASE_URL
  let registration: ServiceWorkerRegistration | undefined
  let checking = false

  async function checkForUpdate() {
    if (checking || document.visibilityState !== 'visible') return

    checking = true
    try {
      registration ??= await navigator.serviceWorker.register(`${scope}sw.js`, {
        scope,
        updateViaCache: 'none',
      })

      if (registration.active && !registration.installing) {
        await registration.update()
      }
    } catch {
      // Retry on reconnection or the next foreground check.
    } finally {
      checking = false
    }
  }

  void checkForUpdate()
  document.addEventListener('visibilitychange', checkForUpdate)
  window.addEventListener('online', checkForUpdate)
  window.setInterval(checkForUpdate, checkInterval)
}
