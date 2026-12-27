// Frame for the onboarding pages (welcome, create, share, join).
// Mobile: full screen. Desktop (lg+): centered white card with border + hard shadow.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LanguageSwitch from './LanguageSwitch'

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen lg:flex lg:items-center lg:justify-center lg:py-10">
      <div className="w-full min-h-screen px-5 py-6 lg:min-h-0 lg:max-w-md lg:rounded-2xl lg:border-ink-2 lg:shadow-hard lg:p-8 bg-white">
        <div className="flex justify-end mb-6">
          <LanguageSwitch />
        </div>
        {children}
        <p className="mt-10 text-center text-xs text-muted">
          <Link to="/privacy" className="underline">{t('privacy.link')}</Link>
        </p>
      </div>
    </div>
  )
}
