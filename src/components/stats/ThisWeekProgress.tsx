// "This week" card on the tiled wall: how many of this week's chores are done.
import { useTranslation } from 'react-i18next'

type Props = {
  done: number
  total: number
}

export default function ThisWeekProgress({ done, total }: Props) {
  const { t } = useTranslation()
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <div className="tiled-wall">
      <span className="tape" aria-hidden="true" />
      <section className="rounded-2xl border-ink-2 bg-white p-5 shadow-hard">
        <p className="label-small">{t('stats.thisWeek')}</p>

        {total === 0 ? (
          <p className="mt-2 font-semibold">{t('thisWeek.empty')}</p>
        ) : (
          <>
            <p className="mt-2 font-heading text-4xl leading-tight">{t('stats.doneOfTotal', { done, total })}</p>
            <div
              role="progressbar"
              aria-valuenow={done}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-label={t('stats.thisWeek')}
              className="mt-4 h-8 overflow-hidden rounded-full border-ink-2 bg-page"
            >
              {/* The orange fill; its right edge gets a border so it reads as a solid block */}
              <div
                className={`h-full bg-hero ${percent > 0 && percent < 100 ? 'border-r-2 border-ink' : ''}`}
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-muted">{t('stats.percentDone', { percent })}</p>
          </>
        )}
      </section>
    </div>
  )
}
