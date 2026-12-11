// Create a new WG: creates the household, adds me as first flatmate, adds the chosen chores.
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import OnboardingLayout from '../components/OnboardingLayout'
import TextField from '../components/TextField'
import ErrorMessage from '../components/ErrorMessage'
import ChorePicker from '../components/ChorePicker'
import { DEFAULT_CHORES } from '../chores'
import { addTask, createHousehold, joinHousehold } from '../api'
import { saveSession } from '../storage'

export default function CreatePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [wgName, setWgName] = useState('')
  const [yourName, setYourName] = useState('')
  // Chosen chores: English names for built-in chores, exactly as typed for custom ones
  const [selectedChores, setSelectedChores] = useState<string[]>(DEFAULT_CHORES)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedCount = selectedChores.length

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (selectedCount === 0) return
    setLoading(true)
    setError(null)

    try {
      // a) create the household
      const household = await createHousehold(wgName.trim())
      // b) join it, so I become the first flatmate
      const me = await joinHousehold(yourName.trim(), household.inviteCode)
      // c) add the chosen chores: built-in ones in English, custom ones as typed
      for (const choreName of selectedChores) {
        await addTask(choreName, household.id)
      }
      // d) remember who I am and go to the share page
      saveSession(household.id, me.id, me.name)
      navigate('/share')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
      setLoading(false)
    }
  }

  return (
    <OnboardingLayout>
      <p className="label-small">{t('create.step')}</p>
      <h1 className="mt-2 text-4xl">{t('create.heading')}</h1>
      <p className="mt-2 text-muted">{t('create.subtext')}</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <TextField label={t('create.wgName')} value={wgName} onChange={setWgName} />
        <TextField label={t('create.yourName')} value={yourName} onChange={setYourName} />

        <div>
          <span className="label-small">{t('create.starterChores')}</span>

          <div className="mt-2">
            <ChorePicker selected={selectedChores} onChange={setSelectedChores} />
          </div>

          <p className="mt-2 text-sm text-muted">{t('create.choresHint')}</p>
        </div>

        <ErrorMessage message={error} />

        {selectedCount === 0 && <p className="text-sm font-semibold text-red-700">{t('create.pickAtLeastOne')}</p>}

        <button type="submit" className="btn-primary mt-2" disabled={loading || selectedCount === 0}>
          {loading ? t('common.loading') : t('create.submit')}
        </button>
      </form>
    </OnboardingLayout>
  )
}
