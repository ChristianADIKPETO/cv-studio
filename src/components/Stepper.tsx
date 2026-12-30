import type { TranslationKey } from '../i18n'

interface StepperProps {
  labels: TranslationKey[]
  current: number
  t: (key: TranslationKey) => string
  onSelect: (index: number) => void
}

export function Stepper({ labels, current, t, onSelect }: StepperProps) {
  return (
    <nav className="stepper no-print" aria-label="Étapes">
      {labels.map((label, index) => (
        <button
          type="button"
          key={label}
          className={`stepper__item${index === current ? ' is-active' : ''}${
            index < current ? ' is-done' : ''
          }`}
          aria-current={index === current ? 'step' : undefined}
          onClick={() => onSelect(index)}
        >
          <span className="stepper__number">{index + 1}</span>
          <span className="stepper__label">{t(label)}</span>
        </button>
      ))}
    </nav>
  )
}
