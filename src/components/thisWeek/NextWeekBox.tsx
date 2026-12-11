// Desktop only: who does what next week.
import { useTranslation } from 'react-i18next'
import Avatar from '../Avatar'
import ChoreLabel from '../ChoreLabel'
import type { PlanEntry } from '../../api'

type Props = {
  entries: PlanEntry[]
  dateRange: string
  myId: number | null
}

export default function NextWeekBox({ entries, dateRange, myId }: Props) {
  const { t } = useTranslation()

  return (
    <section className="rounded-2xl border-ink-2 bg-white p-5">
      <p className="label-small">
        {t('thisWeek.nextWeek')} · {dateRange}
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {entries.map((entry) => {
          const isMe = entry.flatmateId === myId
          return (
            <li key={entry.taskName} className="flex items-center gap-3">
              <Avatar name={entry.flatmateName} isMe={isMe} size={24} />
              <span className="font-semibold">
                <ChoreLabel taskName={entry.taskName} />
              </span>
              <span className="ml-auto text-sm text-muted">{isMe ? t('thisWeek.you') : entry.flatmateName}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
