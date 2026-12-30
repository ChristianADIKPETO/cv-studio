import { uid, type Education } from '../../data'
import { Field } from '../Field'
import { ItemCard } from '../ItemCard'
import type { StepProps } from './types'

function newEducation(): Education {
  return { id: uid(), school: '', degree: '', location: '', start: '', end: '', description: '' }
}

export function EducationStep({ data, setData, t }: StepProps) {
  const items = data.education

  const patch = (id: string, changes: Partial<Education>) =>
    setData((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }))

  const add = () => setData((prev) => ({ ...prev, education: [...prev.education, newEducation()] }))

  const remove = (id: string) =>
    setData((prev) => ({ ...prev, education: prev.education.filter((item) => item.id !== id) }))

  const move = (index: number, direction: -1 | 1) =>
    setData((prev) => {
      const next = [...prev.education]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...prev, education: next }
    })

  return (
    <div className="step-content">
      <div className="step-heading">
        <h2>{t('s3title')}</h2>
        <p>{t('s3hint')}</p>
      </div>

      {items.length === 0 && <p className="empty-note">{t('noItems')}</p>}

      <div className="item-list">
        {items.map((item, index) => (
          <ItemCard
            key={item.id}
            title={item.degree || item.school || t('education')}
            index={index}
            total={items.length}
            labels={{ remove: t('remove'), up: t('up'), down: t('down') }}
            onRemove={() => remove(item.id)}
            onMove={(direction) => move(index, direction)}
          >
            <div className="field-grid">
              <Field label={t('degree')} value={item.degree} onChange={(v) => patch(item.id, { degree: v })} placeholder={t('ph_degree')} />
              <Field label={t('school')} value={item.school} onChange={(v) => patch(item.id, { school: v })} placeholder={t('ph_school')} />
              <Field label={t('eduLocation')} value={item.location} onChange={(v) => patch(item.id, { location: v })} placeholder={t('ph_eduLocation')} />
              <div className="field field--dates">
                <Field label={t('startDate')} type="month" value={item.start} onChange={(v) => patch(item.id, { start: v })} />
                <Field label={t('endDate')} type="month" value={item.end} onChange={(v) => patch(item.id, { end: v })} />
              </div>
              <Field
                label={t('eduDescription')}
                value={item.description}
                onChange={(v) => patch(item.id, { description: v })}
                placeholder={t('ph_eduDescription')}
                multiline
                rows={2}
                full
              />
            </div>
          </ItemCard>
        ))}
      </div>

      <button type="button" className="button button--add" onClick={add}>
        + {t('addEducation')}
      </button>
    </div>
  )
}
