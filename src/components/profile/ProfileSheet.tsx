// The Profile sheet: my avatar, edit my name, language switch and "Leave WG".
// Mobile: slides up from the bottom. Desktop: centered modal.
// Uses the browser's <dialog> element, which gives us Esc-to-close and keeps keyboard focus inside.
import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type SyntheticEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Pencil, X } from 'lucide-react'
import Avatar from '../Avatar'
import LanguageSwitch from '../LanguageSwitch'
import ErrorMessage from '../ErrorMessage'
import { deleteFlatmate, getHousehold, renameFlatmate } from '../../api'
import { clearSession, getFlatmateId, getHouseholdId, setFlatmateName } from '../../storage'

const MAX_NAME_LENGTH = 30

type Props = {
  myName: string
  onNameChanged: (name: string) => void
  onClose: () => void
}

// What the sheet is showing right now
type Screen = 'main' | 'editName' | 'confirmLeave'

export default function ProfileSheet({ myName, onNameChanged, onClose }: Props) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)

  const [screen, setScreen] = useState<Screen>('main')
  const [nameInput, setNameInput] = useState(myName)
  const [wgName, setWgName] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Open the dialog as a modal as soon as it is on the page, and load the WG name for the leave text
  useEffect(() => {
    dialogRef.current?.showModal()
    const householdId = getHouseholdId()
    if (householdId !== null) {
      getHousehold(householdId)
        .then((household) => setWgName(household.name))
        .catch(() => setWgName(null)) // not important enough to show an error; the text falls back
    }
  }, [])

  function goTo(next: Screen) {
    setError(null)
    setNameInput(myName)
    setScreen(next)
  }

  // Esc: go back to the main screen first, close from there
  function handleCancel(event: SyntheticEvent) {
    event.preventDefault()
    if (saving) return
    if (screen === 'main') onClose()
    else goTo('main')
  }

  // A click on the dark area around the sheet hits the <dialog> itself
  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current && !saving) onClose()
  }

  async function saveName(event: FormEvent) {
    event.preventDefault()
    const name = nameInput.trim()
    const myId = getFlatmateId()
    if (name === '' || myId === null) return
    if (name === myName) {
      goTo('main')
      return
    }

    setSaving(true)
    setError(null)
    try {
      const updated = await renameFlatmate(myId, name)
      setFlatmateName(updated.name)
      onNameChanged(updated.name)
      setScreen('main')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'))
    } finally {
      setSaving(false)
    }
  }

  async function leaveWg() {
    const myId = getFlatmateId()
    if (myId === null) return

    setSaving(true)
    setError(null)
    try {
      await deleteFlatmate(myId)
      clearSession()
      navigate('/welcome', { replace: true })
    } catch (err) {
      // Stay logged in, so the user can try again
      setError(err instanceof Error ? err.message : t('errors.generic'))
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-label={t('profile.title')}
      className="m-0 mt-auto w-full max-w-none rounded-t-3xl border-ink-2 bg-white p-0 text-ink animate-sheet-up backdrop:bg-ink/40 lg:m-auto lg:max-w-md lg:rounded-3xl lg:shadow-hard lg:animate-pop-in"
    >
      <div className="relative p-6 pb-8">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label={t('common.close')}
          className="absolute right-4 top-4 rounded-full border-ink-2 p-1 hover:bg-secondary"
        >
          <X size={20} />
        </button>

        {screen === 'confirmLeave' ? (
          // ----- Leave confirmation -----
          <div className="pt-6">
            <h2 className="text-2xl">{t('profile.leaveQuestion', { wg: wgName ?? t('profile.yourWg') })}</h2>
            <p className="mt-3 text-muted">{t('profile.leaveText')}</p>
            <div className="mt-4">
              <ErrorMessage message={error} />
            </div>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={leaveWg}
                disabled={saving}
                className="btn-danger"
              >
                {saving ? t('common.loading') : t('profile.leave')}
              </button>
              <button type="button" onClick={() => goTo('main')} disabled={saving} className="btn-secondary">
                {t('common.cancel')}
              </button>
            </div>
          </div>
        ) : (
          // ----- Main screen (with inline name editing) -----
          <div className="flex flex-col items-center pt-2 text-center">
            <Avatar name={myName} isMe size={96} />

            {screen === 'editName' ? (
              <form onSubmit={saveName} className="mt-4 w-full">
                <label className="block text-left">
                  <span className="label-small">{t('profile.yourName')}</span>
                  <input
                    className="input mt-1"
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    maxLength={MAX_NAME_LENGTH}
                    autoFocus
                    required
                  />
                </label>
                <div className="mt-3 flex gap-3">
                  <button type="button" onClick={() => goTo('main')} disabled={saving} className="btn-secondary">
                    {t('common.cancel')}
                  </button>
                  <button type="submit" disabled={saving || nameInput.trim() === ''} className="btn-primary">
                    {saving ? t('common.loading') : t('common.save')}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="mt-3 font-heading text-3xl break-all">{myName}</p>
                <button
                  type="button"
                  onClick={() => goTo('editName')}
                  className="mt-1 flex items-center gap-1 text-sm font-semibold underline"
                >
                  <Pencil size={14} />
                  {t('profile.editName')}
                </button>
              </>
            )}

            {screen === 'editName' && (
              <div className="mt-3 w-full">
                <ErrorMessage message={error} />
              </div>
            )}

            <div className="mt-6 flex w-full items-center justify-between border-t-2 border-ink pt-4">
              <span className="font-semibold">{t('profile.language')}</span>
              <LanguageSwitch />
            </div>

            <button
              type="button"
              onClick={() => goTo('confirmLeave')}
              className="btn-danger-outline mt-6"
            >
              {t('profile.leave')}
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
