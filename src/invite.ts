// The link flatmates open to join a WG.
export function inviteLinkFor(inviteCode: string): string {
  return `${window.location.origin}/join/${inviteCode}`
}
