// Stats: this week's progress + the all-time leaderboard.
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ErrorMessage from '../components/ErrorMessage'
import PageHeader from '../components/PageHeader'
import ThisWeekProgress from '../components/stats/ThisWeekProgress'
import Leaderboard, { type LeaderboardRow } from '../components/stats/Leaderboard'
import { useProfile } from '../components/profile/profileContext'
import { getPlan, getStats, type PlanEntry, type Stats } from '../api'
import { getFlatmateId, getHouseholdId } from '../storage'

type PageData = {
  stats: Stats[]
  thisWeek: PlanEntry[]
}

export default function StatsPage() {
  const { t } = useTranslation()
  const householdId = getHouseholdId()! // the route guard makes sure this exists
  const myId = getFlatmateId()
  const { myName } = useProfile()

  const [data, setData] = useState<PageData | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Changing this number loads the data again (used by "Try again")
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    Promise.all([getStats(householdId), getPlan(householdId)])
      .then(([stats, thisWeek]) => setData({ stats, thisWeek }))
      .catch((err) => setError(err instanceof Error ? err.message : t('errors.generic')))
  }, [householdId, reloadCount, t])

  function tryAgain() {
    setError(null)
    setData(null)
    setReloadCount(reloadCount + 1)
  }

  const header = <PageHeader title={t('stats.heading')} subtitle={t('stats.subtitle')} />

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
          <div className="h-48 rounded-3xl bg-gray-100 animate-pulse" />
          <div className="h-64 rounded-3xl bg-gray-100 animate-pulse" />
        </div>
      </div>
    )
  }

  // ----- Normal page -----
  const doneThisWeek = data.thisWeek.filter((entry) => entry.done).length

  // "Me": by flatmateId if the backend sends it, otherwise by name (StatsDto has no id yet)
  const rows: LeaderboardRow[] = data.stats.map((stat) => ({
    name: stat.flatmateName,
    doneCount: stat.doneCount,
    isMe: stat.flatmateId !== undefined ? stat.flatmateId === myId : stat.flatmateName === myName,
  }))

  return (
    <div className="flex flex-col gap-6">
      {header}
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <ThisWeekProgress done={doneThisWeek} total={data.thisWeek.length} />
        <Leaderboard rows={rows} />
      </div>
    </div>
  )
}
