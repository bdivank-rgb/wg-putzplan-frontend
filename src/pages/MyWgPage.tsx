// My WG: invite code, flatmates and chores (add / rename / delete).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ErrorMessage from '../components/ErrorMessage'
import PageHeader from '../components/PageHeader'
import InviteCard from '../components/myWg/InviteCard'
import FlatmatesCard from '../components/myWg/FlatmatesCard'
import ChoresCard from '../components/myWg/ChoresCard'
import { getFlatmates, getHousehold, getTasks, type CleaningTask, type Flatmate, type Household } from '../api'
import { getFlatmateId, getHouseholdId } from '../storage'

type PageData = {
  household: Household
  flatmates: Flatmate[]
  tasks: CleaningTask[]
}

export default function MyWgPage() {
  const { t } = useTranslation()
  const householdId = getHouseholdId()! // the route guard makes sure this exists
  const myId = getFlatmateId()

  const [data, setData] = useState<PageData | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Changing this number loads the data again (used by "Try again")
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    Promise.all([getHousehold(householdId), getFlatmates(householdId), getTasks(householdId)])
      .then(([household, flatmates, tasks]) => setData({ household, flatmates, tasks }))
      .catch((err) => setError(err instanceof Error ? err.message : t('errors.generic')))
  }, [householdId, reloadCount, t])

  function tryAgain() {
    setError(null)
    setData(null)
    setReloadCount(reloadCount + 1)
  }

  const header = <PageHeader title={t('nav.myWg')} />

  // ----- Error -----
  if (error) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <ErrorMessage message={error} />
        <button type="button" onClick={tryAgain} className="btn-primary lg:w-auto lg:self-start">
          {t('common.tryAgain')}
        </button>
      </div>
    )
  }

  // ----- Loading -----
  if (!data) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        {header}
        <p className="sr-only">{t('common.loading')}</p>
        <div className="h-40 rounded-3xl bg-gray-100 animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-56 rounded-3xl bg-gray-100 animate-pulse" />
          <div className="h-56 rounded-3xl bg-gray-100 animate-pulse" />
        </div>
      </div>
    )
  }

  // ----- Normal page -----
  return (
    <div className="flex flex-col gap-6">
      {header}
      <InviteCard household={data.household} />
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <FlatmatesCard flatmates={data.flatmates} myId={myId} />
        <ChoresCard
          tasks={data.tasks}
          householdId={householdId}
          onTasksChange={(tasks) => setData({ ...data, tasks })}
        />
      </div>
      <p className="text-center text-xs text-muted">
        <Link to="/privacy" className="underline">{t('privacy.link')}</Link>
      </p>
    </div>
  )
}
