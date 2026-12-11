// List of all chores this week: who does what, and if it is done.
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Avatar from '../Avatar'
import ChoreTile from '../ChoreTile'
import ChoreLabel from '../ChoreLabel'
import { choreFor } from '../../chores'
import type { PlanEntry } from '../../api'

type Props = {
  entries: PlanEntry[]
  myId: number | null
}

export default function WholeWgList({ entries, myId }: Props) {
  const { t } = useTranslation()

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl">{t('thisWeek.wholeWg')}</h2>
        <Link to="/stats" className="text-sm font-semibold underline">
          {t('thisWeek.seeStats')}
        </Link>
      </div>

      <ul className="mt-3 rounded-2xl border-ink-2 divide-y-2 divide-ink overflow-hidden">
        {entries.map((entry) => {
          const isMe = entry.flatmateId === myId
          return (
            <li key={entry.assignmentId ?? entry.taskName} className="flex items-center gap-3 p-3 bg-white">
              <ChoreTile chore={choreFor(entry.taskName)} small />
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">
                  <ChoreLabel taskName={entry.taskName} />
                </p>
                <p className="text-sm text-muted truncate">{isMe ? t('thisWeek.you') : entry.flatmateName}</p>
              </div>
              <Avatar name={entry.flatmateName} isMe={isMe} size={28} />
              <span
                className={`w-16 text-center rounded-full px-2 py-1 text-xs font-bold ${
                  entry.done ? 'bg-ink text-white' : 'bg-gray-200 text-muted'
                }`}
              >
                {entry.done ? t('thisWeek.done') : t('thisWeek.open')}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
