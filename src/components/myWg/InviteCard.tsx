// Top card on My WG: WG name, invite code in big letters, copy / share buttons.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ErrorMessage from '../ErrorMessage'
import InviteActions from '../InviteActions'
import { inviteLinkFor } from '../../invite'
import type { Household } from '../../api'

export default function InviteCard({ household }: { household: Household }) {
  const { t } = useTranslation()
  const [error, setError] = useState<string | null>(null)

  return (
    <section className="rounded-3xl border-ink-2 bg-white p-5 shadow-hard lg:flex lg:items-center lg:gap-8 lg:p-6">
      <div className="lg:flex-1">
        <p className="label-small">{t('myWg.yourWg')}</p>
        <h2 className="mt-1 text-3xl break-words">{household.name}</h2>
        <p className="mt-1 text-sm text-muted">{t('myWg.inviteHint')}</p>
      </div>

      <div className="mt-4 lg:mt-0 lg:w-96">
        <div className="rounded-2xl border-ink-2 bg-secondary p-4 text-center">
          <p className="label-small text-ink">{t('share.inviteCode')}</p>
          <p className="mt-1 font-heading text-4xl tracking-widest break-all">{household.inviteCode}</p>
        </div>
        <p className="mt-2 text-center text-xs text-muted break-all">{inviteLinkFor(household.inviteCode)}</p>
        <div className="mt-3">
          <InviteActions inviteCode={household.inviteCode} onError={setError} />
        </div>
        {error && (
          <div className="mt-3">
            <ErrorMessage message={error} />
          </div>
        )}
      </div>
    </section>
  )
}
