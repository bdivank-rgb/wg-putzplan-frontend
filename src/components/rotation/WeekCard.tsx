// One week in the rotation: who does which chore.
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import Avatar from '../Avatar'
import ChoreTile from '../ChoreTile'
import ChoreLabel from '../ChoreLabel'
import { choreFor } from '../../chores'
import type { PlanEntry } from '../../api'

type Props = {
  week: number // ISO week number
  dateRange: string
  entries: PlanEntry[] // already filtered if "Only my chores" is on
  myCount: number // my chores this week (always counted from all entries)
  isCurrent: boolean
  myId: number | null
}

export default function WeekCard({ week, dateRange, entries, myCount, isCurrent, myId }: Props) {
  const { t } = useTranslation()

  const card = (
    <section className={`flex flex-1 flex-col rounded-2xl border-ink-2 bg-white p-4 ${isCurrent ? 'shadow-hard' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-heading text-4xl leading-none">{t('rotation.weekShort', { week })}</p>
          <p className="mt-1 text-sm text-muted">{dateRange}</p>
        </div>
        {isCurrent && (
          <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">
            {t('rotation.now')}
          </span>
        )}
      </div>

      <ul className="mt-4 flex flex-col gap-2">
        {entries.map((entry, index) => {
          const isMe = entry.flatmateId === myId
          return (
            <li key={`${entry.taskName}-${index}`} className="flex items-center gap-2">
              <ChoreTile chore={choreFor(entry.taskName)} small />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  <ChoreLabel taskName={entry.taskName} />
                </p>
                <p className={`truncate text-sm ${isMe ? 'font-bold text-ink' : 'text-muted'}`}>
                  {isMe ? t('thisWeek.you') : entry.flatmateName}
                </p>
              </div>
              {entry.done && (
                <span className="rounded-full bg-ink p-0.5 text-white" aria-label={t('thisWeek.done')}>
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
              <Avatar name={entry.flatmateName} isMe={isMe} size={24} />
            </li>
          )
        })}
        {entries.length === 0 && <li className="text-sm text-muted">{t('rotation.nothingForYou')}</li>}
      </ul>

      {/* mt-auto pushes the footer down so all cards in a row line up */}
      <p className="mt-auto pt-4 text-sm font-semibold">{t('rotation.yourCount', { count: myCount })}</p>
    </section>
  )

  // Other weeks: just the white card
  if (!isCurrent) return card

  // Current week: the card sits on the "tiled wall" with a tape strip, like "Your turn" on This week
  return (
    <div className="tiled-wall flex flex-col">
      <span className="tape" aria-hidden="true" />
      {card}
    </div>
  )
}
