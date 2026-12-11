// Wraps the app pages: keeps my name in state and shows the Profile sheet when it is opened.
import { useState, type ReactNode } from 'react'
import { ProfileContext } from './profileContext'
import ProfileSheet from './ProfileSheet'
import { getFlatmateName } from '../../storage'

export default function ProfileProvider({ children }: { children: ReactNode }) {
  const [myName, setMyName] = useState(getFlatmateName() ?? '')
  const [isOpen, setIsOpen] = useState(false)

  return (
    <ProfileContext.Provider value={{ myName, openProfile: () => setIsOpen(true) }}>
      {children}
      {isOpen && <ProfileSheet myName={myName} onNameChanged={setMyName} onClose={() => setIsOpen(false)} />}
    </ProfileContext.Provider>
  )
}
