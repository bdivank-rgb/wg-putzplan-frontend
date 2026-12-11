// Chips for the built-in chores + an "Add your own" input. Used on /create and My WG.
// `selected` holds chore names as saved in the backend: English for built-in chores, as typed for custom ones.
import { useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, X } from 'lucide-react'
import { BUILT_IN_CHORES, choreFor } from '../chores'

export const MAX_CHORE_LENGTH = 30

type Props = {
  selected: string[]
  onChange: (selected: string[]) => void
  existing?: string[] // chores the WG already has: their chips are hidden and they count as duplicates
}

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

export default function ChorePicker({ selected, onChange, existing = [] }: Props) {
  const { t } = useTranslation()
  const [newChore, setNewChore] = useState('')
  const [newChoreError, setNewChoreError] = useState<string | null>(null)

  const isExisting = (name: string) => existing.some((e) => sameName(e, name))
  const builtInChips = BUILT_IN_CHORES.filter((chore) => !isExisting(chore.name))
  const customChores = selected.filter((name) => !BUILT_IN_CHORES.some((chore) => chore.name === name))

  function toggle(name: string) {
    onChange(selected.includes(name) ? selected.filter((n) => n !== name) : [...selected, name])
  }

  function addCustomChore() {
    const name = newChore.trim()
    if (name === '' || name.length > MAX_CHORE_LENGTH) return

    // Same as a built-in chore (English name or translated label)?
    const builtIn = BUILT_IN_CHORES.find((chore) => sameName(chore.name, name) || sameName(t(chore.labelKey), name))
    const finalName = builtIn ? builtIn.name : name

    if (isExisting(finalName)) {
      setNewChoreError(t('create.choreAlreadyExists', { chore: name }))
      return
    }
    if (selected.some((s) => sameName(s, finalName))) {
      // Built-in chip already on, or same custom chore already added
      if (!builtIn) {
        setNewChoreError(t('create.choreAlreadyAdded', { chore: name }))
        return
      }
    } else {
      onChange([...selected, finalName])
    }
    setNewChore('')
    setNewChoreError(null)
  }

  // Enter in the "add your own" field adds the chore instead of submitting a form
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addCustomChore()
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {/* Built-in chores: tap to select / unselect */}
        {builtInChips.map((chore) => {
          const isSelected = selected.includes(chore.name)
          const Icon = isSelected ? Check : chore.icon
          return (
            <button
              key={chore.name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggle(chore.name)}
              className={`flex items-center gap-1.5 rounded-full border-ink-2 px-3 py-1.5 text-sm font-semibold ${
                isSelected ? `${chore.colorClass} shadow-[2px_2px_0_#101014]` : 'bg-white text-muted'
              }`}
            >
              <Icon size={16} />
              {t(chore.labelKey)}
            </button>
          )
        })}

        {/* Custom chores: always selected, X removes them */}
        {customChores.map((name) => {
          const Icon = choreFor(name).icon
          return (
            <span
              key={name}
              className="flex items-center gap-1.5 rounded-full border-ink-2 bg-chore-neutral pl-3 pr-1.5 py-1.5 text-sm font-semibold shadow-[2px_2px_0_#101014]"
            >
              <Icon size={16} />
              {name}
              <button
                type="button"
                onClick={() => toggle(name)}
                aria-label={t('create.removeChore', { chore: name })}
                className="rounded-full p-0.5 hover:bg-white"
              >
                <X size={16} />
              </button>
            </span>
          )
        })}
      </div>

      <p className="mt-2 text-sm font-semibold">{t('create.selectedCount', { count: selected.length })}</p>

      {/* Add your own */}
      <div className="mt-3 flex gap-2">
        <input
          className="input py-2 text-sm"
          value={newChore}
          onChange={(event) => {
            setNewChore(event.target.value)
            setNewChoreError(null)
          }}
          onKeyDown={handleKeyDown}
          maxLength={MAX_CHORE_LENGTH}
          placeholder={t('create.addOwnPlaceholder')}
          aria-label={t('create.addOwnPlaceholder')}
        />
        <button
          type="button"
          onClick={addCustomChore}
          disabled={newChore.trim() === ''}
          className="shrink-0 rounded-xl border-ink-2 bg-white px-4 text-sm font-semibold hover:bg-secondary disabled:opacity-50"
        >
          {t('create.addButton')}
        </button>
      </div>
      {newChoreError && <p className="mt-1 text-sm text-red-700">{newChoreError}</p>}
    </div>
  )
}
