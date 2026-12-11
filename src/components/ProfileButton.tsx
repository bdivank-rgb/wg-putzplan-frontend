// My avatar as a button. Tapping it opens the Profile sheet.
import Avatar from './Avatar'
import { useProfile } from './profile/profileContext'

export default function ProfileButton({ size = 48 }: { size?: number }) {
  const { myName, openProfile } = useProfile()

  return (
    <button
      type="button"
      onClick={openProfile}
      aria-label={myName}
      aria-haspopup="dialog"
      className="shrink-0 rounded-full shadow-[2px_2px_0_#101014]"
    >
      <Avatar name={myName} isMe size={size} />
    </button>
  )
}
