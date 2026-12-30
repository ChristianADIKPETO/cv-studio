import { uid, type Project } from '../../data'
import { Field } from '../Field'
import { ItemCard } from '../ItemCard'
import type { StepProps } from './types'

function newProject(): Project {
  return { id: uid(), name: '', description: '', link: '' }
}

export function ExtraStep({ data, setData, t }: StepProps) {
  const patch = (id: string, changes: Partial<Project>) =>
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }))

  const add = () => setData((prev) => ({ ...prev, projects: [...prev.projects, newProject()] }))

  const remove = (id: string) =>
    setData((prev) => ({ ...prev, projects: prev.projects.filter((item) => item.id !== id) }))

  const move = (index: number, direction: -1 | 1) =>
    setData((prev) => {
      const next = [...prev.projects]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...prev, projects: next }
    })

  return (
    <div className="step-content">
      <div className="step-heading">
        <h2>{t('s5title')}</h2>
        <p>{t('s5hint')}</p>
      </div>

      <Field
        label={t('summary')}
        value={data.summary}
        onChange={(value) => setData((prev) => ({ ...prev, summary: value }))}
        placeholder={t('ph_summary')}
        multiline
        rows={5}
        full
      />

      <section className="sub-section">
        <h3>{t('projects')}</h3>
        {data.projects.length === 0 && <p className="empty-note">{t('noItems')}</p>}
        <div className="item-list">
          {data.projects.map((project, index) => (
            <ItemCard
              key={project.id}
              title={project.name || t('projectName')}
              index={index}
              total={data.projects.length}
              labels={{ remove: t('remove'), up: t('up'), down: t('down') }}
              onRemove={() => remove(project.id)}
              onMove={(direction) => move(index, direction)}
            >
              <div className="field-grid">
                <Field label={t('projectName')} value={project.name} onChange={(v) => patch(project.id, { name: v })} placeholder={t('ph_projectName')} />
                <Field label={t('projectLink')} value={project.link} onChange={(v) => patch(project.id, { link: v })} placeholder={t('ph_projectLink')} full />
                <Field label={t('projectDescription')} value={project.description} onChange={(v) => patch(project.id, { description: v })} placeholder={t('ph_projectDescription')} multiline rows={3} full />
              </div>
            </ItemCard>
          ))}
        </div>
        <button type="button" className="button button--add" onClick={add}>
          + {t('addProject')}
        </button>
      </section>

      <Field
        label={t('interests')}
        value={data.interests}
        onChange={(value) => setData((prev) => ({ ...prev, interests: value }))}
        placeholder={t('ph_interests')}
        full
      />
    </div>
  )
}
