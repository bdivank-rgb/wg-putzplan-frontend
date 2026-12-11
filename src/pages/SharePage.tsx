// Shows the invite code + link after creating a WG.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import OnboardingLayout from '../components/OnboardingLayout'
import ErrorMessage from '../components/ErrorMessage'
import InviteActions from '../components/InviteActions'
import { inviteLinkFor } from '../invite'
import { getHousehold, type Household } from '../api'
import { getHouseholdId } from '../storage'

export default function SharePage() {
  const { t } = useTranslation()
  const [household, setHousehold] = useState<Household | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Load the WG once when the page opens
  useEffect(() => {
    const householdId = getHouseholdId()
    if (householdId === null) return
    getHousehold(householdId)
      .then(setHousehold)
      .catch((err) => setError(err instanceof Error ? err.message : t('errors.generic')))
  }, [t])

  const inviteLink = household ? inviteLinkFor(household.inviteCode) : ''

  return (
    <OnboardingLayout>
      <p className="label-small">{t('share.step')}</p>
      <h1 className="mt-2 text-4xl">{t('share.heading', { name: household?.name ?? '…' })}</h1>
      <p className="mt-2 text-muted">{t('share.subtext')}</p>

      <div className="mt-8 rounded-2xl border-ink-2 bg-secondary shadow-hard p-6 text-center">
        <p className="label-small text-ink">{t('share.inviteCode')}</p>
        <p className="mt-2 font-heading text-5xl tracking-widest break-all">{household?.inviteCode ?? '…'}</p>
      </div>

      {household && <p className="mt-4 text-sm text-muted break-all text-center">{inviteLink}</p>}

      <div className="mt-6 flex flex-col gap-3">
        <ErrorMessage message={error} />
        <InviteActions inviteCode={household?.inviteCode ?? null} onError={setError} />
        <Link to="/" className="btn-primary text-center">
          {t('share.goToPlan')}
        </Link>
      </div>
    </OnboardingLayout>
  )
}
