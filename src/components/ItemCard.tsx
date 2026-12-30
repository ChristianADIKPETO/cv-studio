import type { ReactNode } from 'react'

interface ItemCardProps {
  title: string
  index: number
  total: number
  labels: { remove: string; up: string; down: string }
  onRemove: () => void
  onMove: (direction: -1 | 1) => void
  children: ReactNode
}

export function ItemCard({
  title,
  index,
  total,
  labels,
  onRemove,
  onMove,
  children,
}: ItemCardProps) {
  return (
    <article className="item-card">
      <header className="item-card__head">
        <span className="item-card__title">
          <span className="item-card__index">{index + 1}</span>
          {title}
        </span>
        <span className="item-card__actions">
          <button
            type="button"
            className="icon-button"
            title={labels.up}
            aria-label={labels.up}
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            ↑
          </button>
          <button
            type="button"
            className="icon-button"
            title={labels.down}
            aria-label={labels.down}
            disabled={index === total - 1}
            onClick={() => onMove(1)}
          >
            ↓
          </button>
          <button
            type="button"
            className="icon-button icon-button--danger"
            title={labels.remove}
            aria-label={labels.remove}
            onClick={onRemove}
          >
            ×
          </button>
        </span>
      </header>
      <div className="item-card__body">{children}</div>
    </article>
  )
}
