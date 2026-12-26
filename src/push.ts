// Browser push notifications: ask for permission, subscribe this device and send it to the backend.
import { subscribeToPush } from './api'

// The VAPID PUBLIC key (never the private one). Set it in .env and on Vercel as VITE_VAPID_PUBLIC_KEY.
const PUBLIC_KEY = (import.meta.env.VITE_VAPID_PUBLIC_KEY ?? '').trim()

// The browser wants the key as bytes, but it is stored as a URL-safe base64 string
function keyToBytes(base64: string) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return bytes
}

export function isPushSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

export function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

// True when the app was opened from the Home Screen (needed for push on iPhone)
export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function permissionState(): NotificationPermission | 'unsupported' {
  return isPushSupported() ? Notification.permission : 'unsupported'
}

// Errors this function can throw (as Error.message): 'not-supported', 'missing-key', 'denied', or a backend message
export async function enablePush(flatmateId: number): Promise<void> {
  if (!isPushSupported()) throw new Error('not-supported')
  if (!PUBLIC_KEY) throw new Error('missing-key')

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('denied')

  await navigator.serviceWorker.register('/sw.js')
  const registration = await navigator.serviceWorker.ready

  // Reuse the subscription if this device already has one
  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyToBytes(PUBLIC_KEY),
    })
  }

  const json = subscription.toJSON()
  await subscribeToPush({
    flatmateId,
    endpoint: json.endpoint ?? '',
    keys: { p256dh: json.keys?.p256dh ?? '', auth: json.keys?.auth ?? '' },
  })
}
