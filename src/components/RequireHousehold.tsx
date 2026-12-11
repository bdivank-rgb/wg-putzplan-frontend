// Only shows its children if a householdId is saved. Otherwise it sends the user to /welcome.
import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { getHouseholdId } from '../storage'

export default function RequireHousehold({ children }: { children: ReactNode }) {
  if (getHouseholdId() === null) {
    return <Navigate to="/welcome" replace />
  }
  return children
}
