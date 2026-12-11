// One chore on My WG with a small menu: Rename (inline) and Delete (asks first).
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MoreVertical, Pencil, Trash2 } from 'lucide-react'
import ChoreTile from '../ChoreTile'
import ErrorMessage from '../ErrorMessage'
import { MAX_CHORE_LENGTH } from '../ChorePicker'
import { BUILT_IN_CHORES, choreFor, choreLabel } from '../../chores'
import { deleteTask, renameTask, type CleaningTask } from '../../api'

type Props = {
  task: CleaningTask
  otherTasks: CleaningTask[] // for the duplicate check
  householdId: number
  onRenamed: (task: CleaningTask) => void
  onDeleted: (id: number) => void
}

type Mode = 'view' | 'menu' | 'rename' | 'confirmDelete'

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

export default function ChoreRow({ task, otherTasks, householdId, onRenamed, onDeleted }: Props) {
  const { t } = useTranslation()
  const label = choreLabel(task.name, t)

  const [mode, setMode] = useState<Mode>('view')
  const [nameInput, setNameInput] = useState(label)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function switchTo(next: Mode) {
    setError(null)
    setNameInput(label)
    setMode(next)
  }

  async function saveRename(event: FormEvent) {
    event.preventDefault()
    const typed = nameInput.trim()
    if (typed === '' || typed.length > MAX_CHORE_LENGTH) return

    // Typed a built-in name (English or translated)? Save the English name, like on /create.
    const builtIn = BUILT_IN_CHORES.find((chore) => sameName(chore.name, typed) || sameName(t(chore.labelKey), typed))
    const newName = builtIn ? builtIn.name : typed

    if (newName === task.name || typed === label) {
      switchTo('view') // nothing changed
      return
    }
    const duplicate = otherTasks.some((other) => sameName(other.name, newName) || sameName(choreLabel(other.name, t), typed))
    if (duplicate) {
      setError(t('create.choreAlreadyExists', { chore: typed }))
      return
    }

    setSaving(true)
    setError(null)
    try {
      onRenamed(await renameTask(task.id, newName, householdId))
      setMode('view')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
    } finally {
      setSaving(false)
    }
  }

  function handleRenameKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') switchTo('view')
  }

  async function confirmDelete() {
    setSaving(true)
    setError(null)
    try {
      await deleteTask(task.id)
      onDeleted(task.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
      setSaving(false)
    }
  }

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <ChoreTile chore={choreFor(task.name)} small />

        {mode === 'rename' ? (
          <form onSubmit={saveRename} className="flex min-w-0 flex-1 gap-2">
            <input
              className="input min-w-0 py-1.5"
              value={nameInput}
              onChange={(event) => {
                setNameInput(event.target.value)
                setError(null)
              }}
              onKeyDown={handleRenameKeyDown}
              maxLength={MAX_CHORE_LENGTH}
              aria-label={t('myWg.rename')}
              autoFocus
              required
            />
            <button type="submit" disabled={saving} className="shrink-0 rounded-xl border-ink-2 bg-ink px-3 text-sm font-semibold text-white disabled:opacity-50">
              {saving ? '…' : t('common.save')}
            </button>
          </form>
        ) : (
          <span className="min-w-0 flex-1 truncate font-semibold">{label}</span>
        )}

        {mode !== 'rename' && (
          <div className="relative">
            <button
              type="button"
              onClick={() => switchTo(mode === 'menu' ? 'view' : 'menu')}
              aria-label={t('myWg.choreMenu', { chore: label })}
              aria-expanded={mode === 'menu'}
              className="rounded-lg border-2 border-transparent p-1 hover:border-ink"
            >
              <MoreVertical size={20} />
            </button>

            {mode === 'menu' && (
              <>
                {/* Invisible layer: clicking anywhere else closes the menu */}
                <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-10 cursor-default" onClick={() => switchTo('view')} />
                <div className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-xl border-ink-2 bg-white shadow-hard">
                  <button type="button" onClick={() => switchTo('rename')} className="flex w-full items-center gap-2 px-3 py-2 text-left font-semibold hover:bg-secondary">
                    <Pencil size={16} />
                    {t('myWg.rename')}
                  </button>
                  <button type="button" onClick={() => switchTo('confirmDelete')} className="flex w-full items-center gap-2 border-t-2 border-ink px-3 py-2 text-left font-semibold text-red-700 hover:bg-red-50">
                    <Trash2 size={16} />
                    {t('myWg.delete')}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {mode === 'rename' && <p className="mt-1 pl-[52px] text-xs text-muted">{t('myWg.renameHint')}</p>}

      {mode === 'confirmDelete' && (
        <div className="mt-3 rounded-2xl border-ink-2 bg-red-50 p-3">
          <p className="text-sm font-semibold">{t('myWg.deleteQuestion', { chore: label })}</p>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => switchTo('view')} disabled={saving} className="rounded-lg border-ink-2 bg-white px-3 py-1 text-sm font-semibold">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={confirmDelete} disabled={saving} className="rounded-lg border-2 border-red-700 bg-red-700 px-3 py-1 text-sm font-semibold text-white disabled:opacity-50">
              {saving ? t('common.loading') : t('myWg.delete')}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-2">
          <ErrorMessage message={error} />
        </div>
      )}
    </li>
  )
}
