// First screen: explains the app and offers "Create a WG" or "I have an invite code".
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import OnboardingLayout from '../components/OnboardingLayout'
import ChoreTile from '../components/ChoreTile'
import { choreFor } from '../chores'

export default function WelcomePage() {
  const { t } = useTranslation()
  const kitchen = choreFor('Kitchen')

  return (
    <OnboardingLayout>
      <p className="font-heading text-2xl">{t('appName')}</p>

      {/* Preview card */}
      <div className="mt-8 rounded-2xl border-ink-2 bg-hero shadow-hard p-5 flex items-center gap-4">
        <ChoreTile chore={kitchen} />
        <div>
          <p className="text-xs font-bold tracking-widest uppercase">{t('welcome.previewLabel')}</p>
          <p className="font-heading text-2xl">{t('welcome.previewText', { chore: t(kitchen.labelKey) })}</p>
        </div>
      </div>

      <h1 className="mt-10 text-4xl leading-tight">{t('welcome.heading')}</h1>
      <p className="mt-3 text-muted">{t('welcome.subtext')}</p>

      <div className="mt-10 flex flex-col gap-3">
        <Link to="/create" className="btn-primary text-center">
          {t('welcome.createButton')}
        </Link>
        <Link to="/join" className="btn-secondary text-center">
          {t('welcome.joinButton')}
        </Link>
      </div>
    </OnboardingLayout>
  )
}
