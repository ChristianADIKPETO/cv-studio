import type { CSSProperties, ReactNode } from 'react'
import { formatMonth, type CVData } from '../data'
import type { Lang, TranslationKey } from '../i18n'
import type { TFunction } from './steps/types'

interface CvDocumentProps {
  data: CVData
  lang: Lang
  t: TFunction
}

interface ContactItem {
  key: TranslationKey
  value: string
  href?: string
}

function externalUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value
  return `https://${value}`
}

function Section({ title, children, name }: { title: string; children: ReactNode; name: string }) {
  return (
    <section className={`cv-section cv-section--${name}`}>
      <h3 className="cv-section__title">{title}</h3>
      {children}
    </section>
  )
}

function Bullets({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length === 0) return null
  return (
    <ul className="cv-bullets">
      {lines.map((line, index) => (
        <li key={`${index}-${line.slice(0, 12)}`}>{line}</li>
      ))}
    </ul>
  )
}

export function CvDocument({ data, lang, t }: CvDocumentProps) {
  const { personal, settings } = data

  const contacts: ContactItem[] = [
    { key: 'email', value: personal.email, href: `mailto:${personal.email}` },
    { key: 'phone', value: personal.phone, href: `tel:${personal.phone.replace(/\s/g, '')}` },
    { key: 'location', value: personal.location },
    { key: 'website', value: personal.website, href: externalUrl(personal.website) },
    { key: 'linkedin', value: personal.linkedin, href: externalUrl(personal.linkedin) },
    { key: 'github', value: personal.github, href: externalUrl(personal.github) },
  ].filter((item) => item.value.trim() !== '')

  const hasContent =
    personal.fullName.trim() !== '' ||
    personal.title.trim() !== '' ||
    data.summary.trim() !== '' ||
    data.interests.trim() !== '' ||
    data.experiences.length > 0 ||
    data.education.length > 0 ||
    data.skills.length > 0 ||
    data.languages.length > 0 ||
    data.projects.length > 0

  if (!hasContent) {
    return (
      <div className="cv-page cv-page--empty">
        <p>{t('emptyPreview')}</p>
      </div>
    )
  }

  const groupedSkills = data.skills.reduce<Record<string, string[]>>((groups, skill) => {
    if (!skill.name.trim()) return groups
    const category = skill.category.trim() || t('skills')
    if (!groups[category]) groups[category] = []
    groups[category].push(skill.name.trim())
    return groups
  }, {})

  return (
    <div
      className={`cv-page cv-page--${settings.template}`}
      style={{ '--accent': settings.accent } as CSSProperties}
    >
      <header className="cv-header">
        <h2 className="cv-name">{personal.fullName.trim() || t('cvNoName')}</h2>
        {personal.title.trim() && <p className="cv-title">{personal.title}</p>}
        {contacts.length > 0 && (
          <div className="cv-header__contact">
            {contacts.map((item) => (
              <span key={item.key} className="cv-header__contact-item">
                {item.href ? (
                  <a href={item.href} target="_blank" rel="noreferrer">
                    {item.value}
                  </a>
                ) : (
                  item.value
                )}
              </span>
            ))}
          </div>
        )}
      </header>

      <aside className="cv-aside">
        {contacts.length > 0 && (
          <Section title={t('cvContact')} name="contact">
            <ul className="cv-contact-list">
              {contacts.map((item) => (
                <li key={item.key}>
                  <span className="cv-contact-list__label">{t(item.key)}</span>
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noreferrer">
                      {item.value}
                    </a>
                  ) : (
                    <span>{item.value}</span>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {Object.keys(groupedSkills).length > 0 && (
          <Section title={t('cvSkills')} name="skills">
            <div className="cv-skill-groups">
              {Object.entries(groupedSkills).map(([category, names]) => (
                <div className="cv-skill-group" key={category}>
                  <strong>{category}</strong>
                  <p>{names.join(' · ')}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {data.languages.length > 0 && (
          <Section title={t('cvLanguages')} name="languages">
            <ul className="cv-simple-list">
              {data.languages.map((item) => (
                <li key={item.id}>
                  <span>{item.name}</span>
                  <span className="cv-level">{t(item.level)}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {data.interests.trim() && (
          <Section title={t('cvInterests')} name="interests">
            <p className="cv-plain">{data.interests}</p>
          </Section>
        )}
      </aside>

      <main className="cv-main">
        {data.summary.trim() && (
          <Section title={t('cvProfile')} name="profile">
            <p className="cv-plain">{data.summary}</p>
          </Section>
        )}

        {data.experiences.length > 0 && (
          <Section title={t('cvExperience')} name="experience">
            {data.experiences.map((item) => {
              const period = [
                formatMonth(item.start, lang),
                item.current ? t('present') : formatMonth(item.end, lang),
              ]
                .filter(Boolean)
                .join(' — ')
              return (
                <div className="cv-entry" key={item.id}>
                  <div className="cv-entry__head">
                    <div>
                      <h4>{item.position}</h4>
                      <p className="cv-entry__sub">{[item.company, item.location].filter(Boolean).join(' · ')}</p>
                    </div>
                    {period && <span className="cv-period">{period}</span>}
                  </div>
                  {item.description && <Bullets text={item.description} />}
                </div>
              )
            })}
          </Section>
        )}

        {data.education.length > 0 && (
          <Section title={t('cvEducation')} name="education">
            {data.education.map((item) => {
              const period = [formatMonth(item.start, lang), formatMonth(item.end, lang)]
                .filter(Boolean)
                .join(' — ')
              return (
                <div className="cv-entry" key={item.id}>
                  <div className="cv-entry__head">
                    <div>
                      <h4>{item.degree}</h4>
                      <p className="cv-entry__sub">{[item.school, item.location].filter(Boolean).join(' · ')}</p>
                    </div>
                    {period && <span className="cv-period">{period}</span>}
                  </div>
                  {item.description && <p className="cv-entry__note">{item.description}</p>}
                </div>
              )
            })}
          </Section>
        )}

        {data.projects.length > 0 && (
          <Section title={t('cvProjects')} name="projects">
            {data.projects.map((project) => (
              <div className="cv-entry" key={project.id}>
                <div className="cv-entry__head">
                  <h4>{project.name}</h4>
                  {project.link && (
                    <a className="cv-link" href={externalUrl(project.link)} target="_blank" rel="noreferrer">
                      {project.link}
                    </a>
                  )}
                </div>
                {project.description && <p className="cv-entry__note">{project.description}</p>}
              </div>
            ))}
          </Section>
        )}
      </main>
    </div>
  )
}
