// Title + subtitle at the top of every app page.
// On mobile it also shows my avatar (on desktop the avatar is in the top bar).
import type { ReactNode } from 'react'
import ProfileButton from './ProfileButton'

type Props = {
  title: string
  subtitle?: string
  children?: ReactNode // extra lines below the subtitle
}

export default function PageHeader({ title, subtitle, children }: Props) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[28px] leading-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
        {children}
      </div>
      <div className="lg:hidden">
        <ProfileButton />
      </div>
    </header>
  )
}
