// Small helpers around localStorage, so the key names live in one place.

const KEYS = {
  householdId: 'householdId',
  flatmateId: 'flatmateId',
  flatmateName: 'flatmateName',
} as const

export function getHouseholdId(): number | null {
  const value = localStorage.getItem(KEYS.householdId)
  return value ? Number(value) : null
}

export function getFlatmateId(): number | null {
  const value = localStorage.getItem(KEYS.flatmateId)
  return value ? Number(value) : null
}

export function getFlatmateName(): string | null {
  return localStorage.getItem(KEYS.flatmateName)
}

export function setFlatmateName(name: string) {
  localStorage.setItem(KEYS.flatmateName, name)
}

export function saveSession(householdId: number, flatmateId: number, flatmateName: string) {
  localStorage.setItem(KEYS.householdId, String(householdId))
  localStorage.setItem(KEYS.flatmateId, String(flatmateId))
  localStorage.setItem(KEYS.flatmateName, flatmateName)
}

export function clearSession() {
  localStorage.removeItem(KEYS.householdId)
  localStorage.removeItem(KEYS.flatmateId)
  localStorage.removeItem(KEYS.flatmateName)
}
