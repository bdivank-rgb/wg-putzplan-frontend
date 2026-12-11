// Red error box. Renders nothing when there is no message.
export default function ErrorMessage({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-xl border-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800">
      {message}
    </p>
  )
}
