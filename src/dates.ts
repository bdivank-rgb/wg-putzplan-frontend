// Small date helpers for weeks (Monday to Sunday).

// Monday of the week that contains `date`
export function mondayOf(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysSinceMonday = (monday.getDay() + 6) % 7 // Sunday=0 -> 6, Monday=1 -> 0
  monday.setDate(monday.getDate() - daysSinceMonday)
  return monday
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

// "2026-12-14" (local time, the format the backend expects for LocalDate)
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// ISO week number (weeks start on Monday, week 1 contains the first Thursday)
export function isoWeek(date: Date): number {
  const thursday = addDays(mondayOf(date), 3)
  const firstJanuary = new Date(thursday.getFullYear(), 0, 1)
  const dayOfYear = Math.round((thursday.getTime() - firstJanuary.getTime()) / 86400000)
  return Math.floor(dayOfYear / 7) + 1
}

// "Dec 7 – Dec 13" (EN) or "7. Dez. – 13. Dez." (DE)
export function weekRange(monday: Date, language: string): string {
  const format = (date: Date) => date.toLocaleDateString(language, { day: 'numeric', month: 'short' })
  return `${format(monday)} – ${format(addDays(monday, 6))}`
}

// "2026-12-14" -> Date (local time, no timezone shift)
export function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}
