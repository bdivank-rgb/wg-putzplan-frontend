// Shared "profile" state for the app pages: my current name and a way to open the Profile sheet.
import { createContext, useContext } from 'react'

export type ProfileContextValue = {
  myName: string
  openProfile: () => void
}

export const ProfileContext = createContext<ProfileContextValue | null>(null)

export function useProfile(): ProfileContextValue {
  const value = useContext(ProfileContext)
  if (!value) throw new Error('useProfile must be used inside <ProfileProvider>')
  return value
}
