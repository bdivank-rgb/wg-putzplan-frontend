// One week in the rotation: who does which chore.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Pencil } from 'lucide-react'
import ErrorMessage from '../ErrorMessage'
import Avatar from '../Avatar'
import ChoreTile from '../ChoreTile'
import ChoreLabel from '../ChoreLabel'
import { choreFor } from '../../chores'
import type { Flatmate, PlanEntry } from '../../api'

type Props = {
  week: number // ISO week number
  dateRange: string
  entries: PlanEntry[] // already filtered if "Only my chores" is on
  myCount: number // my chores this week (always counted from all entries)
  isCurrent: boolean
  myId: number | null
  allEntries: PlanEntry[] // the whole week, unfiltered (used when editing)
  flatmates: Flatmate[]
  onSave: (entries: { taskId: number; flatmateId: number }[]) => Promise<void>
}

export default function WeekCard({ week, dateRange, entries, myCount, isCurrent, myId, allEntries, flatmates, onSave }: Props) {
  const { t } = useTranslation()

  // Edit mode: one choice (flatmateId) per chore, keyed by taskId
  const [editing, setEditing] = useState(false)
  const [choices, setChoices] = useState<Record<number, number>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function startEditing() {
    const start: Record<number, number> = {}
    allEntries.forEach((entry) => (start[entry.taskId] = entry.flatmateId))
    setChoices(start)
    setError(null)
    setEditing(true)
  }

  async function save() {
    setSaving(true)
    setError(null)
    try {
      await onSave(allEntries.map((entry) => ({ taskId: entry.taskId, flatmateId: choices[entry.taskId] })))
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
    } finally {
      setSaving(false)
    }
  }

  const card = (
    <section className={`flex flex-1 flex-col rounded-2xl border-ink-2 bg-white p-4 ${isCurrent ? 'shadow-hard' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-heading text-4xl leading-none">{t('rotation.weekShort', { week })}</p>
          <p className="mt-1 text-sm text-muted">{dateRange}</p>
        </div>
        <div className="flex items-center gap-2">
          {isCurrent && (
            <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">
              {t('rotation.now')}
            </span>
          )}
          {!editing && allEntries.length > 0 && flatmates.length > 0 && (
            <button
              type="button"
              onClick={startEditing}
              aria-label={t('rotation.editLabel', { week })}
              title={t('rotation.edit')}
              className="rounded-full border-ink-2 bg-white p-1.5 hover:bg-secondary"
            >
              <Pencil size={14} />
            </button>
          )}
        </div>
      </div>

      {editing && (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-sm text-muted">{t('rotation.editHint')}</p>
          {allEntries.map((entry) => (
            <label key={entry.taskId} className="flex items-center gap-2">
              <ChoreTile chore={choreFor(entry.taskName)} small />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  <ChoreLabel taskName={entry.taskName} />
                </span>
                <select
                  value={choices[entry.taskId]}
                  onChange={(e) => setChoices({ ...choices, [entry.taskId]: Number(e.target.value) })}
                  aria-label={t('rotation.whoDoes', { chore: entry.taskName })}
                  className="mt-1 w-full rounded-lg border-ink-2 bg-white px-2 py-1.5 text-sm"
                >
                  {flatmates.map((flatmate) => (
                    <option key={flatmate.id} value={flatmate.id}>
                      {flatmate.id === myId ? `${flatmate.name} (${t('thisWeek.you')})` : flatmate.name}
                    </option>
                  ))}
                </select>
              </span>
            </label>
          ))}
          <ErrorMessage message={error} />
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing(false)} disabled={saving} className="btn-secondary py-2 text-sm">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={save} disabled={saving} className="btn-primary py-2 text-sm">
              {saving ? t('rotation.saving') : t('common.save')}
            </button>
          </div>
        </div>
      )}

      {!editing && (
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
      )}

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
