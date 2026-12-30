import type { CVData } from '../data'

function nonEmpty(values: (string | undefined)[]): string[] {
  return values.filter((value): value is string => Boolean(value && value.trim()))
}

/** Convertit le CV édité en texte brut pour l'analyse et le chat. */
export function cvToText(data: CVData, t: (key: string) => string): string {
  const lines: string[] = [data.personal.fullName, data.personal.title]

  lines.push(
    nonEmpty([
      data.personal.email,
      data.personal.phone,
      data.personal.location,
      data.personal.website,
      data.personal.linkedin,
      data.personal.github,
    ]).join(' · '),
  )

  if (data.summary.trim()) {
    lines.push('', t('cvProfile'), data.summary.trim())
  }

  if (data.experiences.length) {
    lines.push('', t('cvExperience'))
    data.experiences.forEach((item, index) => {
      if (index > 0) lines.push('')
      lines.push(
        nonEmpty([item.position, item.company, item.location]).join(' · '),
        nonEmpty([item.start, item.current ? t('present') : item.end]).join(' — '),
        item.description.trim(),
      )
    })
  }

  if (data.education.length) {
    lines.push('', t('cvEducation'))
    data.education.forEach((item, index) => {
      if (index > 0) lines.push('')
      lines.push(
        nonEmpty([item.degree, item.school, item.location]).join(' · '),
        nonEmpty([item.start, item.end]).join(' — '),
        item.description.trim(),
      )
    })
  }

  if (data.skills.length) {
    lines.push('', t('cvSkills'))
    for (const skill of data.skills) {
      lines.push(nonEmpty([skill.category, skill.name]).join(' : '))
    }
  }

  if (data.languages.length) {
    lines.push('', t('cvLanguages'))
    for (const language of data.languages) {
      lines.push(`${language.name} : ${t(language.level)}`)
    }
  }

  if (data.projects.length) {
    lines.push('', t('cvProjects'))
    data.projects.forEach((project, index) => {
      if (index > 0) lines.push('')
      lines.push(nonEmpty([project.name, project.link]).join(' · '), project.description.trim())
    })
  }

  if (data.interests.trim()) {
    lines.push('', t('cvInterests'), data.interests.trim())
  }

  return lines.filter((line) => line !== undefined).join('\n')
}
