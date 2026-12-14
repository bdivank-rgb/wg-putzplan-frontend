// Rotation page: who does which chore in the next 4 weeks.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import ErrorMessage from '../components/ErrorMessage'
import PageHeader from '../components/PageHeader'
import WeekCard from '../components/rotation/WeekCard'
import { editWeek, getFlatmates, getPlanPreview, type Flatmate, type PlanPreview } from '../api'
import { getFlatmateId, getHouseholdId } from '../storage'
import { isoWeek, mondayOf, parseIsoDate, toIsoDate, weekRange } from '../dates'

export default function RotationPage() {
  const { t, i18n } = useTranslation()
  const householdId = getHouseholdId()! // the route guard makes sure this exists
  const myId = getFlatmateId()

  const [preview, setPreview] = useState<PlanPreview | null>(null)
  const [flatmates, setFlatmates] = useState<Flatmate[]>([])
  const [error, setError] = useState<string | null>(null)
  const [onlyMine, setOnlyMine] = useState(false)
  // Changing this number loads the data again (used by "Try again")
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    Promise.all([getPlanPreview(householdId), getFlatmates(householdId)])
      .then(([previewData, flatmateData]) => {
        setPreview(previewData)
        setFlatmates(flatmateData)
      })
      .catch((err) => setError(err instanceof Error ? err.message : t('errors.generic')))
  }, [householdId, reloadCount, t])

  // Saves an edited week, then loads the rotation again so every card shows the new state
  async function saveWeek(weekStart: string, entries: { taskId: number; flatmateId: number }[]) {
    await editWeek(householdId, weekStart, entries)
    setPreview(await getPlanPreview(householdId))
  }

  function tryAgain() {
    setError(null)
    setPreview(null)
    setReloadCount(reloadCount + 1)
  }

  const header = (
    <PageHeader title={t('rotation.heading')} subtitle={t('rotation.subtitle')}>
      <p className="mt-2 text-sm">{t('rotation.explanation')}</p>
    </PageHeader>
  )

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
  if (!preview) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        {header}
        <p className="sr-only">{t('common.loading')}</p>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  // Weeks sorted by date (keys are "YYYY-MM-DD", so text sorting works)
  const weeks = Object.keys(preview)
    .sort()
    .map((key) => ({ monday: parseIsoDate(key), entries: preview[key] }))

  // ----- Empty: no chores in the WG -----
  if (weeks.every((week) => week.entries.length === 0)) {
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
  const currentMonday = toIsoDate(mondayOf(new Date()))

  return (
    <div className="flex flex-col gap-6">
      {header}

      <button
        type="button"
        aria-pressed={onlyMine}
        onClick={() => setOnlyMine(!onlyMine)}
        className={`self-start flex items-center gap-1.5 rounded-full border-ink-2 px-4 py-2 text-sm font-semibold ${
          onlyMine ? 'bg-hero shadow-[2px_2px_0_#101014]' : 'bg-white'
        }`}
      >
        {onlyMine && <Check size={16} />}
        {t('rotation.onlyMine')}
      </button>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
        {weeks.map((week) => {
          const mine = week.entries.filter((entry) => entry.flatmateId === myId)
          return (
            <WeekCard
              key={toIsoDate(week.monday)}
              week={isoWeek(week.monday)}
              dateRange={weekRange(week.monday, i18n.language)}
              entries={onlyMine ? mine : week.entries}
              myCount={mine.length}
              isCurrent={toIsoDate(week.monday) === currentMonday}
              myId={myId}
              allEntries={week.entries}
              flatmates={flatmates}
              onSave={(entries) => saveWeek(toIsoDate(week.monday), entries)}
            />
          )
        })}
      </div>
    </div>
  )
}
