// Avatar colors. Me = hero orange. Everyone else gets a color picked from their name, so it never changes.

const OTHER_COLORS = ['#8EC5FF', '#D6B8FF', '#9EE6B8', '#FFD43B']
export const MY_COLOR = '#FF8A5C'

export function avatarColor(name: string, isMe: boolean): string {
  if (isMe) return MY_COLOR
  // Add up the character codes and use the remainder to pick a color
  let sum = 0
  for (const char of name) sum += char.charCodeAt(0)
  return OTHER_COLORS[sum % OTHER_COLORS.length]
}
