// Card on "This week": turn on push notifications for this device.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bell, BellRing } from 'lucide-react'
import ErrorMessage from '../ErrorMessage'
import { getFlatmateId } from '../../storage'
import { enablePush, isIos, isPushSupported, isStandalone, permissionState } from '../../push'

type Status = 'idle' | 'loading' | 'on' | 'error'

export default function NotificationsCard() {
  const { t } = useTranslation()
  const flatmateId = getFlatmateId()
  const [status, setStatus] = useState<Status>(permissionState() === 'granted' ? 'on' : 'idle')
  const [error, setError] = useState<string | null>(null)

  // iPhone: push only works when the app is opened from the Home Screen
  const needsHomeScreen = isIos() && !isStandalone()

  // Nothing to offer: no flatmate yet, or a browser without push (and not the iPhone case above)
  if (flatmateId === null || (!needsHomeScreen && !isPushSupported())) return null

  // Already on: a small line, so the card does not take space every day
  if (status === 'on') {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <BellRing size={16} aria-hidden="true" />
        {t('notifications.on')}
      </p>
    )
  }

  async function turnOn() {
    setStatus('loading')
    setError(null)
    try {
      await enablePush(flatmateId!)
      setStatus('on')
    } catch (err) {
      const reason = err instanceof Error ? err.message : ''
      setStatus('error')
      setError(reason === 'denied' ? t('notifications.denied') : t('notifications.failed'))
    }
  }

  return (
    <section className="rounded-3xl border-ink-2 bg-white p-5 shadow-hard lg:flex lg:items-center lg:gap-6">
      <div className="flex items-start gap-3 lg:flex-1">
        <Bell size={24} className="mt-1 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-xl">{t('notifications.title')}</h2>
          <p className="mt-1 text-sm text-muted">
            {needsHomeScreen ? t('notifications.iosHint') : t('notifications.text')}
          </p>
        </div>
      </div>

      {!needsHomeScreen && (
        <div className="mt-4 lg:mt-0 lg:w-72">
          <button type="button" onClick={turnOn} disabled={status === 'loading'} className="btn-primary">
            {status === 'loading' ? t('notifications.turningOn') : t('notifications.button')}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-3 lg:mt-0">
          <ErrorMessage message={error} />
        </div>
      )}
    </section>
  )
}
