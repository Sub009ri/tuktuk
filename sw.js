// Service worker: push-уведомления «тук-тук» для браузера (Android Chrome, ПК).
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch { d = { title: e.data && e.data.text() } }
  const from = d.fromName || 'Кто-то'
  // iOS и Chrome требуют показывать уведомление на каждый push, даже если сайт открыт
  e.waitUntil(self.registration.showNotification(d.title || `✉️ Срочное письмо от ${from}`, {
    body: d.body || 'Думаю о тебе ♥',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'tuktuk',
    renotify: true,
    vibrate: [200, 100, 200, 100, 600],
    data: { url: `./#ping=${encodeURIComponent(d.pingId || '1')}&from=${encodeURIComponent(from)}&text=${encodeURIComponent(d.text || '')}` },
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const w of wins) { if ('focus' in w) { await w.navigate(url).catch(() => {}); return w.focus() } }
    return self.clients.openWindow(url)
  })())
})
