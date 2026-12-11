// The orange "Your turn this week" card with my chores and checkboxes.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import ChoreTile from '../ChoreTile'
import ChoreLabel from '../ChoreLabel'
import ErrorMessage from '../ErrorMessage'
import { choreFor, choreLabel } from '../../chores'
import { markAssignmentDone, type PlanEntry } from '../../api'

type Props = {
  myEntries: PlanEntry[]
  onMarkedDone: (assignmentId: number) => void
}

export default function YourTurnCard({ myEntries, onMarkedDone }: Props) {
  const { t } = useTranslation()
  // The assignment we are asking "are you sure?" about
  const [confirmingId, setConfirmingId] = useState<number | null>(null)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const choresLeft = myEntries.filter((entry) => !entry.done).length

  async function confirmDone(assignmentId: number) {
    setSavingId(assignmentId)
    setError(null)
    try {
      await markAssignmentDone(assignmentId)
      onMarkedDone(assignmentId)
      setConfirmingId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
    } finally {
      setSavingId(null)
    }
  }

  let headline: string
  if (myEntries.length === 0) headline = t('thisWeek.nothingForYou')
  else if (choresLeft === 0) headline = t('thisWeek.allDone')
  else headline = t('thisWeek.choresLeft', { count: choresLeft })

  return (
    <section className="rounded-3xl border-ink-2 bg-hero shadow-hard p-5">
      <p className="text-xs font-bold tracking-widest uppercase">{t('thisWeek.yourTurn')}</p>
      <p className="mt-1 font-heading text-3xl">{headline}</p>

      <ul className="mt-4 flex flex-col gap-3">
        {myEntries.map((entry) => {
          const id = entry.assignmentId
          const chore = choreFor(entry.taskName)
          const isConfirming = id !== null && confirmingId === id

          return (
            <li key={id ?? entry.taskName} className="rounded-2xl border-ink-2 bg-white p-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={entry.done}
                  aria-label={t('thisWeek.markDoneLabel', { chore: choreLabel(entry.taskName, t) })}
                  disabled={entry.done || id === null}
                  onClick={() => setConfirmingId(id)}
                  className={`w-7 h-7 shrink-0 rounded-lg border-ink-2 flex items-center justify-center ${
                    entry.done ? 'bg-ink text-white' : 'bg-white hover:bg-secondary'
                  }`}
                >
                  {entry.done && <Check size={18} strokeWidth={3} />}
                </button>
                <ChoreTile chore={chore} small />
                <div className={entry.done ? 'line-through text-muted' : ''}>
                  <p className="font-semibold">
                    <ChoreLabel taskName={entry.taskName} />
                  </p>
                  <p className="text-sm text-muted">{t('thisWeek.dueSunday')}</p>
                </div>
              </div>

              {/* Small confirm, because the backend has no undo */}
              {isConfirming && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t-2 border-ink pt-3">
                  <p className="text-sm font-semibold mr-auto">
                    {t('thisWeek.confirmQuestion', { chore: choreLabel(entry.taskName, t) })}
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmingId(null)}
                    disabled={savingId === id}
                    className="rounded-lg border-ink-2 px-3 py-1 text-sm font-semibold"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmDone(id)}
                    disabled={savingId === id}
                    className="rounded-lg border-ink-2 bg-ink text-white px-3 py-1 text-sm font-semibold disabled:opacity-50"
                  >
                    {savingId === id ? t('common.loading') : t('thisWeek.confirmYes')}
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {error && (
        <div className="mt-3">
          <ErrorMessage message={error} />
        </div>
      )}
    </section>
  )
}
