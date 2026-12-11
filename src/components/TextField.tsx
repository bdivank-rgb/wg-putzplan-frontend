// A labeled text input with an optional hint below it.
type Props = {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
  className?: string
}

export default function TextField({ label, value, onChange, hint, className = '' }: Props) {
  return (
    <label className="block">
      <span className="label-small">{label}</span>
      <input
        className={`input mt-1 ${className}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
      {hint && <span className="block mt-1 text-sm text-muted">{hint}</span>}
    </label>
  )
}
