// Service worker: runs in the background, even when the app tab is closed.
// It receives push messages from the backend and shows them as notifications.

self.addEventListener('push', (event) => {
  const text = event.data ? event.data.text() : 'WG Putzplan'
  event.waitUntil(
    self.registration.showNotification('WG Putzplan', {
      body: text,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
    }),
  )
})

// Tapping the notification opens the app (or focuses it if it is already open)
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus()
      }
      return clients.openWindow('/')
    }),
  )
})
