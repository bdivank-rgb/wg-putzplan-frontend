// Built-in chores: the name saved in the backend (English), translation key, color class and icon.
// Any other name (a custom chore) gets a neutral grey tile with a sparkles icon.
import {
  Bath,
  BrushCleaning,
  CookingPot,
  Droplets,
  Footprints,
  Grid2x2,
  Recycle,
  Refrigerator,
  ShoppingCart,
  Sparkles,
  Sprout,
  Trash2,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'
import type { TFunction } from 'i18next'

export type Chore = {
  name: string // saved in the backend like this
  labelKey: string // i18n key for built-in chores, '' for custom chores
  colorClass: string
  icon: LucideIcon
}

export const BUILT_IN_CHORES: Chore[] = [
  { name: 'Kitchen', labelKey: 'chores.kitchen', colorClass: 'bg-kitchen', icon: UtensilsCrossed },
  { name: 'Bathroom', labelKey: 'chores.bathroom', colorClass: 'bg-bathroom', icon: Bath },
  { name: 'Trash', labelKey: 'chores.trash', colorClass: 'bg-trash', icon: Trash2 },
  { name: 'Vacuuming', labelKey: 'chores.vacuuming', colorClass: 'bg-vacuuming', icon: BrushCleaning },
  { name: 'Mopping', labelKey: 'chores.mopping', colorClass: 'bg-mopping', icon: Droplets },
  { name: 'Dishes', labelKey: 'chores.dishes', colorClass: 'bg-dishes', icon: CookingPot },
  { name: 'Recycling', labelKey: 'chores.recycling', colorClass: 'bg-recycling', icon: Recycle },
  { name: 'Hallway & stairs', labelKey: 'chores.hallway', colorClass: 'bg-hallway', icon: Footprints },
  { name: 'Fridge', labelKey: 'chores.fridge', colorClass: 'bg-fridge', icon: Refrigerator },
  { name: 'Windows', labelKey: 'chores.windows', colorClass: 'bg-windows', icon: Grid2x2 },
  { name: 'Plants', labelKey: 'chores.plants', colorClass: 'bg-plants', icon: Sprout },
  { name: 'Shopping', labelKey: 'chores.shopping', colorClass: 'bg-shopping', icon: ShoppingCart },
]

// Selected on /create when the page opens
export const DEFAULT_CHORES = ['Kitchen', 'Bathroom', 'Trash']

// Finds the style for any chore name. Unknown (custom) names get the neutral look.
export function choreFor(taskName: string): Chore {
  const known = BUILT_IN_CHORES.find((chore) => chore.name.toLowerCase() === taskName.toLowerCase())
  return known ?? { name: taskName, labelKey: '', colorClass: 'bg-chore-neutral', icon: Sparkles }
}

// The visible name: translated for built-in chores, exactly as typed for custom ones.
export function choreLabel(taskName: string, t: TFunction): string {
  const chore = choreFor(taskName)
  return chore.labelKey ? t(chore.labelKey) : taskName
}
