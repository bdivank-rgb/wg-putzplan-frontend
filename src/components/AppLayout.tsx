// The shell around the main app pages:
// - desktop (lg and up): header with logo, tabs, language switch and avatar
// - mobile: bottom navigation with 4 tabs
import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CalendarCheck, Home, RefreshCw, BarChart3 } from 'lucide-react'
import LanguageSwitch from './LanguageSwitch'
import ProfileButton from './ProfileButton'

const TABS = [
  { to: '/', label: 'nav.thisWeek', icon: CalendarCheck },
  { to: '/rotation', label: 'nav.rotation', icon: RefreshCw },
  { to: '/stats', label: 'nav.stats', icon: BarChart3 },
  { to: '/my-wg', label: 'nav.myWg', icon: Home },
]

export default function AppLayout() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen">
      {/* Desktop header */}
      <header className="hidden lg:block border-b-2 border-ink bg-white">
        <div className="max-w-5xl mx-auto flex items-center gap-8 px-6 py-4">
          <span className="font-heading text-2xl">{t('appName')}</span>

          <nav className="flex gap-2">
            {TABS.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg font-semibold border-2 ${
                    isActive ? 'bg-hero border-ink shadow-hard' : 'border-transparent hover:border-ink'
                  }`
                }
              >
                {t(tab.label)}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-4">
            <LanguageSwitch />
            <ProfileButton size={40} />
          </div>
        </div>
      </header>

      {/* Page content (extra bottom padding on mobile so the nav does not cover it) */}
      <main className="max-w-5xl mx-auto px-4 py-6 pb-24 lg:px-6 lg:pb-6">
        <Outlet />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t-2 border-ink grid grid-cols-4">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2 text-xs font-semibold ${
                isActive ? 'text-ink' : 'text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`p-1 rounded-lg ${isActive ? 'bg-hero border-ink-2' : 'border-2 border-transparent'}`}>
                  <tab.icon size={20} />
                </span>
                {t(tab.label)}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
