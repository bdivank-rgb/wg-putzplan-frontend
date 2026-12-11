// A small colored square with the chore's icon.
import type { Chore } from '../chores'

type Props = {
  chore: Chore
  small?: boolean
}

export default function ChoreTile({ chore, small = false }: Props) {
  const Icon = chore.icon
  const size = small ? 'w-10 h-10 rounded-lg' : 'w-14 h-14 rounded-xl'
  return (
    <div className={`${size} shrink-0 border-ink-2 flex items-center justify-center ${chore.colorClass}`}>
      <Icon size={small ? 20 : 26} />
    </div>
  )
}
