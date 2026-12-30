import { useId } from 'react'

interface FieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  hint?: string
  multiline?: boolean
  rows?: number
  full?: boolean
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  hint,
  multiline = false,
  rows = 4,
  full = false,
}: FieldProps) {
  const id = useId()
  return (
    <div className={`field${full ? ' field--full' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {hint && <small className="field-hint">{hint}</small>}
    </div>
  )
}
