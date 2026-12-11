// Join an existing WG with an invite code. The code can come from the URL (/join/:code).
import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import OnboardingLayout from '../components/OnboardingLayout'
import TextField from '../components/TextField'
import ErrorMessage from '../components/ErrorMessage'
import { joinHousehold } from '../api'
import { saveSession } from '../storage'

export default function JoinPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { code } = useParams()

  const [inviteCode, setInviteCode] = useState(code ?? '')
  const [yourName, setYourName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const me = await joinHousehold(yourName.trim(), inviteCode.trim())
      saveSession(me.householdId, me.id, me.name)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
      setLoading(false)
    }
  }

  return (
    <OnboardingLayout>
      <p className="label-small">{t('join.label')}</p>
      <h1 className="mt-2 text-4xl">{t('join.heading')}</h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <TextField
          label={t('join.inviteCode')}
          value={inviteCode}
          onChange={setInviteCode}
          hint={code ? t('join.inviteCodeHint') : undefined}
          className="font-heading text-2xl tracking-widest"
        />
        <TextField label={t('join.yourName')} value={yourName} onChange={setYourName} hint={t('join.yourNameHint')} />

        <ErrorMessage message={error} />

        <button type="submit" className="btn-primary mt-2" disabled={loading}>
          {loading ? t('common.loading') : t('join.submit')}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">{t('join.footer')}</p>
    </OnboardingLayout>
  )
}
