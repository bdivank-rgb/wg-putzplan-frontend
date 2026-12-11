// All chores of the WG, with "+ Add chore" (same chips as on /create) and rename / delete per chore.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import ChorePicker from '../ChorePicker'
import ErrorMessage from '../ErrorMessage'
import ChoreRow from './ChoreRow'
import { addTask, type CleaningTask } from '../../api'

type Props = {
  tasks: CleaningTask[]
  householdId: number
  onTasksChange: (tasks: CleaningTask[]) => void
}

export default function ChoresCard({ tasks, householdId, onTasksChange }: Props) {
  const { t } = useTranslation()
  const [adding, setAdding] = useState(false)
  const [newChores, setNewChores] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function closeAddPanel() {
    setAdding(false)
    setNewChores([])
    setError(null)
  }

  async function saveNewChores() {
    setSaving(true)
    setError(null)
    const added: CleaningTask[] = []
    try {
      // One POST per chore
      for (const name of newChores) {
        added.push(await addTask(name, householdId))
      }
      onTasksChange([...tasks, ...added])
      closeAddPanel()
    } catch (err) {
      // Keep the ones that worked, leave the rest selected so the user can try again
      onTasksChange([...tasks, ...added])
      setNewChores(newChores.filter((name) => !added.some((task) => task.name === name)))
      setError(err instanceof Error ? err.message : t('errors.generic'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="rounded-3xl border-ink-2 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl">{t('myWg.chores')}</h2>
          <p className="text-sm text-muted">{t('myWg.choresCount', { count: tasks.length })}</p>
        </div>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 rounded-xl border-ink-2 bg-hero px-3 py-2 text-sm font-semibold shadow-[2px_2px_0_#101014]"
          >
            <Plus size={16} />
            {t('myWg.addChore')}
          </button>
        )}
      </div>

      {adding && (
        <div className="mt-4 rounded-2xl border-ink-2 bg-page p-4">
          <ChorePicker selected={newChores} onChange={setNewChores} existing={tasks.map((task) => task.name)} />
          <p className="mt-3 text-sm text-muted">{t('myWg.addHint')}</p>
          {error && (
            <div className="mt-3">
              <ErrorMessage message={error} />
            </div>
          )}
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={closeAddPanel} disabled={saving} className="btn-secondary">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={saveNewChores} disabled={saving || newChores.length === 0} className="btn-primary">
              {saving ? t('common.loading') : t('myWg.addSelected', { count: newChores.length })}
            </button>
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        <p className="mt-4 text-muted">{t('myWg.noChores')}</p>
      ) : (
        <ul className="mt-2 divide-y-2 divide-ink/10">
          {tasks.map((task) => (
            <ChoreRow
              key={task.id}
              task={task}
              otherTasks={tasks.filter((other) => other.id !== task.id)}
              householdId={householdId}
              onRenamed={(renamed) => onTasksChange(tasks.map((other) => (other.id === renamed.id ? renamed : other)))}
              onDeleted={(id) => onTasksChange(tasks.filter((other) => other.id !== id))}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
