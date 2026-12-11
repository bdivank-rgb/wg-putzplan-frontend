// Everyone in the WG. No remove buttons: people can only leave themselves (Profile sheet).
import { useTranslation } from 'react-i18next'
import Avatar from '../Avatar'
import type { Flatmate } from '../../api'

type Props = {
  flatmates: Flatmate[]
  myId: number | null
}

export default function FlatmatesCard({ flatmates, myId }: Props) {
  const { t } = useTranslation()

  return (
    <section className="rounded-3xl border-ink-2 bg-white p-5">
      <h2 className="text-2xl">{t('myWg.flatmates')}</h2>
      <p className="text-sm text-muted">{t('myWg.flatmatesCount', { count: flatmates.length })}</p>

      <ul className="mt-4 flex flex-col gap-3">
        {flatmates.map((flatmate) => {
          const isMe = flatmate.id === myId
          return (
            <li key={flatmate.id} className="flex items-center gap-3">
              <Avatar name={flatmate.name} isMe={isMe} size={36} />
              <span className="min-w-0 flex-1 truncate font-semibold">{flatmate.name}</span>
              {isMe && (
                <span className="rounded-full bg-hero border-ink-2 px-2.5 py-0.5 text-xs font-bold">{t('thisWeek.you')}</span>
              )}
            </li>
          )
        })}
      </ul>

      <p className="mt-4 text-sm text-muted">{t('myWg.leaveHint')}</p>
    </section>
  )
}
