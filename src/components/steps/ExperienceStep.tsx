import { uid, type Experience } from '../../data'
import { Field } from '../Field'
import { ItemCard } from '../ItemCard'
import type { StepProps } from './types'

function newExperience(): Experience {
  return {
    id: uid(),
    company: '',
    position: '',
    location: '',
    start: '',
    end: '',
    current: false,
    description: '',
  }
}

export function ExperienceStep({ data, setData, t }: StepProps) {
  const items = data.experiences

  const patch = (id: string, changes: Partial<Experience>) =>
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }))

  const add = () => setData((prev) => ({ ...prev, experiences: [...prev.experiences, newExperience()] }))

  const remove = (id: string) =>
    setData((prev) => ({ ...prev, experiences: prev.experiences.filter((item) => item.id !== id) }))

  const move = (index: number, direction: -1 | 1) =>
    setData((prev) => {
      const next = [...prev.experiences]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...prev, experiences: next }
    })

  return (
    <div className="step-content">
      <div className="step-heading">
        <h2>{t('s2title')}</h2>
        <p>{t('s2hint')}</p>
      </div>

      {items.length === 0 && <p className="empty-note">{t('noItems')}</p>}

      <div className="item-list">
        {items.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.position || item.company || t('experience')}
            index={index}
            total={items.length}
            labels={{ remove: t('remove'), up: t('up'), down: t('down') }}
            onRemove={() => remove(item.id)}
            onMove={(direction) => move(index, direction)}
          >
            <div className="field-grid">
              <Field label={t('position')} value={item.position} onChange={(v) => patch(item.id, { position: v })} placeholder={t('ph_position')} />
              <Field label={t('company')} value={item.company} onChange={(v) => patch(item.id, { company: v })} placeholder={t('ph_company')} />
              <Field label={t('expLocation')} value={item.location} onChange={(v) => patch(item.id, { location: v })} placeholder={t('ph_expLocation')} />
              <div className="field field--dates">
                <Field label={t('startDate')} type="month" value={item.start} onChange={(v) => patch(item.id, { start: v })} />
                <Field label={t('endDate')} type="month" value={item.current ? '' : item.end} onChange={(v) => patch(item.id, { end: v })} />
              </div>
              <label className="checkbox-field field--full">
                <input
                  type="checkbox"
                  checked={item.current}
                  onChange={(event) => patch(item.id, { current: event.target.checked, end: event.target.checked ? '' : item.end })}
                />
                <span>{t('current')}</span>
              </label>
              <Field
                label={t('description')}
                value={item.description}
                onChange={(v) => patch(item.id, { description: v })}
                placeholder={t('ph_description')}
                hint={t('descriptionHint')}
                multiline
                rows={4}
                full
              />
            </div>
          </ItemCard>
        ))}
      </div>

      <button type="button" className="button button--add" onClick={add}>
        + {t('addExperience')}
      </button>
    </div>
  )
}
