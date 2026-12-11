// A round avatar with a simple friendly face. The color comes from avatarColors.ts.
import { avatarColor } from '../avatarColors'

type Props = {
  name: string
  isMe?: boolean
  size?: number // in pixels
  className?: string
}

export default function Avatar({ name, isMe = false, size = 32, className = '' }: Props) {
  const color = avatarColor(name, isMe)

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={`shrink-0 ${className}`} role="img" aria-label={name}>
      <circle cx="20" cy="20" r="19" fill={color} stroke="#101014" strokeWidth="2" />
      {/* eyes */}
      <circle cx="14.5" cy="17" r="2.2" fill="#101014" />
      <circle cx="25.5" cy="17" r="2.2" fill="#101014" />
      {/* smile */}
      <path d="M13.5 24 Q20 30 26.5 24" fill="none" stroke="#101014" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
