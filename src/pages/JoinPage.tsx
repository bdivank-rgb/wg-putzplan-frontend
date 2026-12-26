// Join an existing WG with an invite code. The code can come from the URL (/join/:code).
// Two ways in:
// - "new": join with your name (creates a new flatmate)
// - "existing": you are already in this WG (e.g. on a new device or the iPhone Home Screen app),
//   so you pick your name from the list and no new flatmate is created
import { useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import OnboardingLayout from '../components/OnboardingLayout'
import TextField from '../components/TextField'
import ErrorMessage from '../components/ErrorMessage'
import Avatar from '../components/Avatar'
import {
  getFlatmates,
  getHouseholdByInviteCode,
  joinHousehold,
  type Flatmate,
  type Household,
} from '../api'
import { saveSession } from '../storage'

type Mode = 'new' | 'existing'

export default function JoinPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { code } = useParams()
  const [searchParams] = useSearchParams()

  // /join?existing=1 (from the welcome page) opens directly in "I'm already in this WG" mode
  const [mode, setMode] = useState<Mode>(searchParams.get('existing') ? 'existing' : 'new')
  const [inviteCode, setInviteCode] = useState(code ?? '')
  const [yourName, setYourName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Filled in "existing" mode after the WG was found
  const [household, setHousehold] = useState<Household | null>(null)
  const [flatmates, setFlatmates] = useState<Flatmate[]>([])

  function switchMode(next: Mode) {
    setMode(next)
    setError(null)
    setHousehold(null)
    setFlatmates([])
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (mode === 'new') {
        const me = await joinHousehold(yourName.trim(), inviteCode.trim())
        saveSession(me.householdId, me.id, me.name)
        navigate('/')
        return
      }

      // "existing": find the WG and show who lives there
      const found = await getHouseholdByInviteCode(inviteCode.trim())
      const people = await getFlatmates(found.id)
      setHousehold(found)
      setFlatmates(people)
      setLoading(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
      setLoading(false)
    }
  }

  function pickFlatmate(flatmate: Flatmate) {
    if (!household) return
    saveSession(household.id, flatmate.id, flatmate.name)
    navigate('/')
  }

  // ----- "Existing" mode, step 2: who are you? -----
  if (mode === 'existing' && household) {
    return (
      <OnboardingLayout>
        <p className="label-small">{household.name}</p>
        <h1 className="mt-2 text-4xl">{t('join.whoAreYou')}</h1>
        <p className="mt-2 text-muted">{t('join.whoAreYouHint')}</p>

        {flatmates.length === 0 ? (
          <p className="mt-8 font-semibold">{t('join.noFlatmates')}</p>
        ) : (
          <ul className="mt-8 flex flex-col gap-3">
            {flatmates.map((flatmate) => (
              <li key={flatmate.id}>
                <button
                  type="button"
                  onClick={() => pickFlatmate(flatmate)}
                  className="btn-secondary flex items-center gap-3 text-left"
                >
                  <span aria-hidden="true">
                    <Avatar name={flatmate.name} size={36} />
                  </span>
                  <span className="break-words">{flatmate.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <button type="button" onClick={() => switchMode('existing')} className="btn-secondary mt-6">
          {t('join.otherCode')}
        </button>
      </OnboardingLayout>
    )
  }

  // ----- Form: invite code (+ name when joining as someone new) -----
  return (
    <OnboardingLayout>
      <p className="label-small">{mode === 'new' ? t('join.label') : t('join.existingLabel')}</p>
      <h1 className="mt-2 text-4xl">{mode === 'new' ? t('join.heading') : t('join.existingHeading')}</h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <TextField
          label={t('join.inviteCode')}
          value={inviteCode}
          onChange={setInviteCode}
          hint={code ? t('join.inviteCodeHint') : undefined}
          className="font-heading text-2xl tracking-widest"
        />
        {mode === 'new' && (
          <TextField label={t('join.yourName')} value={yourName} onChange={setYourName} hint={t('join.yourNameHint')} />
        )}

        <ErrorMessage message={error} />

        <button type="submit" className="btn-primary mt-2" disabled={loading}>
          {loading ? t('common.loading') : mode === 'new' ? t('join.submit') : t('join.findWg')}
        </button>
      </form>

      <button
        type="button"
        onClick={() => switchMode(mode === 'new' ? 'existing' : 'new')}
        className="mt-6 w-full text-center text-sm font-semibold underline"
      >
        {mode === 'new' ? t('join.alreadyMember') : t('join.newMember')}
      </button>

      <p className="mt-6 text-center text-sm text-muted">{t('join.footer')}</p>
    </OnboardingLayout>
  )
}
