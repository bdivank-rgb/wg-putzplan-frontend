// "All time" leaderboard: chores done per flatmate, most first.
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Trophy } from 'lucide-react'
import Avatar from '../Avatar'
import { avatarColor } from '../../avatarColors'

export type LeaderboardRow = {
  name: string
  doneCount: number
  isMe: boolean
}

export default function Leaderboard({ rows }: { rows: LeaderboardRow[] }) {
  const { t } = useTranslation()

  // Most done first; same count -> alphabetical
  const sorted = [...rows].sort((a, b) => b.doneCount - a.doneCount || a.name.localeCompare(b.name))
  const topCount = sorted.length > 0 ? sorted[0].doneCount : 0

  return (
    <section className="rounded-3xl border-ink-2 bg-white p-5">
      <h2 className="text-2xl">{t('stats.allTime')}</h2>
      <p className="text-sm text-muted">{t('stats.allTimeHint')}</p>

      {topCount === 0 ? (
        // Empty state: nobody has done anything yet
        <div className="mt-4 rounded-2xl border-ink-2 bg-page p-5 text-center">
          <p className="font-semibold">{t('stats.empty')}</p>
          <Link to="/" className="btn-primary mt-4 inline-block w-auto">
            {t('nav.thisWeek')}
          </Link>
        </div>
      ) : (
        <ol className="mt-4 flex flex-col gap-3">
          {sorted.map((row, index) => {
            // Same count = same rank (e.g. 1, 1, 3)
            const rank = sorted.findIndex((other) => other.doneCount === row.doneCount) + 1
            const isTop = row.doneCount === topCount
            const barPercent = (row.doneCount / topCount) * 100

            return (
              <li key={`${row.name}-${index}`} className="flex items-center gap-3">
                <span className="w-5 text-right font-heading text-lg">{rank}</span>
                <Avatar name={row.name} isMe={row.isMe} size={32} />

                <div className="min-w-0 flex-1">
                  <p className={`flex items-center gap-1 truncate text-sm ${row.isMe ? 'font-bold' : 'font-semibold text-muted'}`}>
                    {row.isMe ? t('thisWeek.you') : row.name}
                    {isTop && <Trophy size={14} className="shrink-0 text-ink" aria-label={t('stats.top')} />}
                  </p>
                  {/* Bar relative to the top person */}
                  <div className="mt-1 h-4">
                    {row.doneCount > 0 && (
                      <div
                        className="h-full rounded-full border-ink-2"
                        style={{ width: `${barPercent}%`, minWidth: '16px', backgroundColor: avatarColor(row.name, row.isMe) }}
                      />
                    )}
                  </div>
                </div>

                <span className="w-8 text-right font-heading text-xl">{row.doneCount}</span>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
