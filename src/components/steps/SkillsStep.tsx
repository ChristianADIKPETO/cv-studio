import { uid, type LanguageLevel, type LanguageItem, type Skill } from '../../data'
import { Field } from '../Field'
import type { StepProps } from './types'

const levels: LanguageLevel[] = ['beginner', 'intermediate', 'advanced', 'native']

export function SkillsStep({ data, setData, t }: StepProps) {
  const patchSkill = (id: string, changes: Partial<Skill>) =>
    setData((prev) => ({
      ...prev,
      skills: prev.skills.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }))

  const patchLanguage = (id: string, changes: Partial<LanguageItem>) =>
    setData((prev) => ({
      ...prev,
      languages: prev.languages.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    }))

  const removeSkill = (id: string) =>
    setData((prev) => ({ ...prev, skills: prev.skills.filter((item) => item.id !== id) }))

  const removeLanguage = (id: string) =>
    setData((prev) => ({ ...prev, languages: prev.languages.filter((item) => item.id !== id) }))

  return (
    <div className="step-content">
      <div className="step-heading">
        <h2>{t('s4title')}</h2>
        <p>{t('s4hint')}</p>
      </div>

      <section className="sub-section">
        <h3>{t('skills')}</h3>
        {data.skills.length === 0 && <p className="empty-note">{t('noSkills')}</p>}
        <div className="item-list">
          {data.skills.map((skill) => (
            <div className="item-row" key={skill.id}>
              <Field label={t('skillName')} value={skill.name} onChange={(v) => patchSkill(skill.id, { name: v })} placeholder={t('ph_skillName')} />
              <Field label={t('category')} value={skill.category} onChange={(v) => patchSkill(skill.id, { category: v })} placeholder={t('ph_category')} />
              <button type="button" className="icon-button icon-button--danger item-row__remove" title={t('remove')} aria-label={t('remove')} onClick={() => removeSkill(skill.id)}>
                ×
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="button button--add"
          onClick={() => setData((prev) => ({ ...prev, skills: [...prev.skills, { id: uid(), name: '', category: '' }] }))}
        >
          + {t('addSkill')}
        </button>
      </section>

      <section className="sub-section">
        <h3>{t('languages')}</h3>
        {data.languages.length === 0 && <p className="empty-note">{t('noLanguages')}</p>}
        <div className="item-list">
          {data.languages.map((language) => (
            <div className="item-row" key={language.id}>
              <Field label={t('languageName')} value={language.name} onChange={(v) => patchLanguage(language.id, { name: v })} placeholder={t('ph_languageName')} />
              <div className="field">
                <label htmlFor={`level-${language.id}`}>{t('level')}</label>
                <select
                  id={`level-${language.id}`}
                  value={language.level}
                  onChange={(event) => patchLanguage(language.id, { level: event.target.value as LanguageLevel })}
                >
                  {levels.map((level) => (
                    <option key={level} value={level}>
                      {t(level)}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="icon-button icon-button--danger item-row__remove" title={t('remove')} aria-label={t('remove')} onClick={() => removeLanguage(language.id)}>
                ×
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="button button--add"
          onClick={() =>
            setData((prev) => ({
              ...prev,
              languages: [...prev.languages, { id: uid(), name: '', level: 'intermediate' }],
            }))
          }
        >
          + {t('addLanguage')}
        </button>
      </section>
    </div>
  )
}
