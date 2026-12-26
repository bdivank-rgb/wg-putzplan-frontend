// "This week" page: my chores, the whole WG's chores, and (desktop) next week + small stats.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Avatar from '../components/Avatar'
import ErrorMessage from '../components/ErrorMessage'
import YourTurnCard from '../components/thisWeek/YourTurnCard'
import WholeWgList from '../components/thisWeek/WholeWgList'
import NextWeekBox from '../components/thisWeek/NextWeekBox'
import NotificationsCard from '../components/thisWeek/NotificationsCard'
import { getFlatmates, getHousehold, getPlan, getPlanPreview, type Flatmate, type PlanEntry } from '../api'
import { getFlatmateId, getHouseholdId } from '../storage'
import PageHeader from '../components/PageHeader'
import { useProfile } from '../components/profile/profileContext'
import { addDays, isoWeek, mondayOf, toIsoDate, weekRange } from '../dates'

// Everything the page needs from the backend
type PageData = {
  wgName: string
  thisWeek: PlanEntry[]
  nextWeek: PlanEntry[]
  flatmates: Flatmate[]
}

export default function ThisWeekPage() {
  const { t, i18n } = useTranslation()
  const householdId = getHouseholdId()! // the route guard makes sure this exists
  const myId = getFlatmateId()
  const { myName } = useProfile()

  const [data, setData] = useState<PageData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const thisMonday = mondayOf(new Date())
  const nextMonday = addDays(thisMonday, 7)

  // Changing this number loads the data again (used by "Try again")
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    async function loadData(): Promise<PageData> {
      // Load everything at the same time
      const [plan, household, preview, flatmates] = await Promise.all([
        getPlan(householdId),
        getHousehold(householdId),
        // Preview does NOT save anything in the database (GET /api/plan?date=… would)
        getPlanPreview(householdId),
        getFlatmates(householdId),
      ])
      return {
        wgName: household.name,
        thisWeek: plan,
        nextWeek: preview[toIsoDate(addDays(mondayOf(new Date()), 7))] ?? [],
        flatmates,
      }
    }

    loadData()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : t('errors.generic')))
  }, [householdId, reloadCount, t])

  function tryAgain() {
    setError(null)
    setData(null)
    setReloadCount(reloadCount + 1)
  }

  // After a successful PUT: mark that entry as done in our local data
  function handleMarkedDone(assignmentId: number) {
    if (!data) return
    setData({
      ...data,
      thisWeek: data.thisWeek.map((entry) => (entry.assignmentId === assignmentId ? { ...entry, done: true } : entry)),
    })
  }

  // ----- Header (shown in every state) -----
  const subtitle = t('thisWeek.subtitle', {
    wg: data?.wgName ?? '…',
    week: isoWeek(thisMonday),
    range: weekRange(thisMonday, i18n.language),
  })

  const header = <PageHeader title={t('thisWeek.hi', { name: myName })} subtitle={subtitle} />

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
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-56 rounded-3xl bg-gray-100 animate-pulse" />
          <div className="h-56 rounded-2xl bg-gray-100 animate-pulse" />
        </div>
      </div>
    )
  }

  // ----- Empty: no chores in the WG -----
  if (data.thisWeek.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div className="rounded-2xl border-ink-2 bg-white p-6 text-center">
          <p className="font-semibold">{t('thisWeek.empty')}</p>
          <Link to="/my-wg" className="btn-secondary mt-4 inline-block w-auto">
            {t('nav.myWg')}
          </Link>
        </div>
      </div>
    )
  }

  // ----- Normal page -----
  const myEntries = data.thisWeek.filter((entry) => entry.flatmateId === myId)
  const doneCount = data.thisWeek.filter((entry) => entry.done).length

  return (
    <div className="flex flex-col gap-6">
      {header}

      <NotificationsCard />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Left column: the "tiled wall" panel with a tape strip on top */}
        <div className="tiled-wall flex flex-col gap-6">
          <span className="tape" aria-hidden="true" />
          <YourTurnCard myEntries={myEntries} onMarkedDone={handleMarkedDone} />
          <div className="hidden lg:block">
            <NextWeekBox entries={data.nextWeek} dateRange={weekRange(nextMonday, i18n.language)} myId={myId} />
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <WholeWgList entries={data.thisWeek} myId={myId} />

          <div className="hidden lg:grid grid-cols-2 gap-4">
            <div className="rounded-2xl border-ink-2 bg-white p-4">
              <p className="label-small">{t('thisWeek.doneThisWeek')}</p>
              <p className="mt-2 font-heading text-3xl">
                {doneCount} / {data.thisWeek.length}
              </p>
            </div>
            <div className="rounded-2xl border-ink-2 bg-white p-4">
              <p className="label-small">{t('thisWeek.flatmates')}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {data.flatmates.map((flatmate) => (
                  <Avatar key={flatmate.id} name={flatmate.name} isMe={flatmate.id === myId} size={32} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
