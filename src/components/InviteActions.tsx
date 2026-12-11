// "Copy link" and "Share…" buttons for an invite code. Used on /share and My WG.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Copy, Share2 } from 'lucide-react'
import { inviteLinkFor } from '../invite'

type Props = {
  inviteCode: string | null // null while loading: buttons are disabled
  onError: (message: string) => void
}

export default function InviteActions({ inviteCode, onError }: Props) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const canShare = typeof navigator.share === 'function'

  async function copyLink() {
    if (!inviteCode) return
    try {
      await navigator.clipboard.writeText(inviteLinkFor(inviteCode))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      onError(t('share.copyFailed'))
    }
  }

  async function shareLink() {
    if (!inviteCode) return
    try {
      await navigator.share({ title: t('appName'), text: t('share.shareText'), url: inviteLinkFor(inviteCode) })
    } catch {
      // user closed the share sheet, nothing to do
    }
  }

  return (
    <div className="flex gap-3">
      <button onClick={copyLink} disabled={!inviteCode} className="btn-secondary flex items-center justify-center gap-2">
        <Copy size={18} />
        {copied ? t('share.copied') : t('share.copy')}
      </button>
      {canShare && (
        <button onClick={shareLink} disabled={!inviteCode} className="btn-secondary flex items-center justify-center gap-2">
          <Share2 size={18} />
          {t('share.share')}
        </button>
      )}
    </div>
  )
}
