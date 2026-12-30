import { uid, type CVData, type Education, type Experience, type LanguageItem, type LanguageLevel, type Project, type Skill } from '../data'
import type { Lang } from '../i18n'

type SectionKey = 'profile' | 'experience' | 'education' | 'skills' | 'languages' | 'projects' | 'interests' | 'contact'

const sectionPatterns: { key: SectionKey; pattern: RegExp }[] = [
  { key: 'profile', pattern: /^\s*(profil|résumé|resume|à propos|about|summary|profile)\b/i },
  { key: 'experience', pattern: /^\s*(expériences? professionnelles?|expériences?|experiences?|work history|parcours professionnel|emplois?)\b/i },
  { key: 'education', pattern: /^\s*(formations?|diplômes?|education|qualifications?|scolarité)\b/i },
  { key: 'skills', pattern: /^\s*(compétences?|skills?|expertises?|technologies?)\b/i },
  { key: 'languages', pattern: /^\s*(langues?|languages?)\b/i },
  { key: 'projects', pattern: /^\s*(projets?|projects?)\b/i },
  { key: 'interests', pattern: /^\s*(centres? d['’]intérêt|loisirs|interests?|hobbies)\b/i },
  { key: 'contact', pattern: /^\s*(contact|coordonnées|contact details)\b/i },
]

function detectSection(line: string): SectionKey | null {
  return sectionPatterns.find((section) => section.pattern.test(line))?.key ?? null
}

function splitChunks(lines: string[]): string[][] {
  const chunks: string[][] = []
  let current: string[] = []
  for (const line of lines) {
    if (line.trim() === '') {
      if (current.length) chunks.push(current)
      current = []
    } else {
      current.push(line.trim())
    }
  }
  if (current.length) chunks.push(current)
  return chunks
}

function hasDate(line: string): boolean {
  return /\b(?:19|20)\d{2}\b|\b(?:present|aujourd|current)\b/i.test(line)
}

function splitEntries(chunks: string[][]): string[][] {
  const result: string[][] = []
  for (const chunk of chunks) {
    let current: string[] = []
    for (let index = 0; index < chunk.length; index += 1) {
      const line = chunk[index]
      // Une ligne de titre suivie d'une date commence une nouvelle entrée.
      if (!hasDate(line) && index + 1 < chunk.length && hasDate(chunk[index + 1])) {
        if (current.length) result.push(current)
        current = [line]
      } else {
        current.push(line)
      }
    }
    if (current.length) result.push(current)
  }
  return result
}

function entryFields(content: string[]): {
  first: string
  second: string
  location: string
  rest: string[]
} {
  const parts = content[0]?.split(/\s*[|·]\s*/).map((part) => part.trim()) ?? []
  if (parts.length > 1) {
    return {
      first: parts[0],
      second: parts[1],
      location: parts.slice(2).join(' · '),
      rest: content.slice(1),
    }
  }
  return {
    first: content[0] ?? '',
    second: content[1] ?? '',
    location: '',
    rest: content.slice(2),
  }
}

function extractDates(line: string): { start: string; end: string; current: boolean } {
  const current = /\b(?:present|aujourd|en cours|current|actual|now)\b/i.test(line)
  const years = [...line.matchAll(/\b(?:19|20)\d{2}\b/g)].map((match) => match[0])
  if (years.length === 0) return { start: '', end: '', current }
  const isoDates = [...line.matchAll(/\b((?:19|20)\d{2})\s*[-/.]\s*(0?[1-9]|1[0-2])\b/g)].map((match) => ({
    index: match.index ?? 0,
    value: `${match[1]}-${match[2].padStart(2, '0')}`,
  }))
  const monthYearDates = [...line.matchAll(/\b(0?[1-9]|1[0-2])\s*[/.-]\s*((?:19|20)\d{2})\b/g)].map((match) => ({
    index: match.index ?? 0,
    value: `${match[2]}-${match[1].padStart(2, '0')}`,
  }))
  const found = [...isoDates, ...monthYearDates].sort((a, b) => a.index - b.index)
  const start = found[0]?.value ?? `${years[0]}-01`
  const end = current ? '' : found[1]?.value ?? (years[1] ? `${years[1]}-01` : '')
  return { start, end, current }
}

function parseHeader(lines: string[], lang: Lang) {
  const text = lines.join('\n')
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? ''
  const phone = text.match(/(?:\+\d[\d\s().-]{7,}\d)|\b0[1-9](?:[\s.-]?\d{2}){4}\b/)?.[0] ?? ''
  const linkedin = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/\S+/i)?.[0] ?? ''
  const github = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/\S+/i)?.[0] ?? ''
  const website =
    text.match(/https?:\/\/(?!linkedin|github)[^\s]+/i)?.[0] ??
    text.match(/\b(?:www\.)?[a-z0-9-]+\.(?:fr|com|net|io|eu)\b/i)?.[0] ??
    ''

  const candidates = lines
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 2 &&
        line.length < 70 &&
        !/@|https?:\/\/|linkedin|github|www\./i.test(line) &&
        !detectSection(line) &&
        !/^\d/.test(line),
    )

  const stopWords = lang === 'fr' ? /^(cv|curriculum|vitae)$/i : /^(cv|curriculum|vitae|resume)$/i
  const meaningful = candidates.filter((line) => !stopWords.test(line))
  const fullName = meaningful[0] ?? ''
  const title = meaningful[1] ?? ''
  const location =
    meaningful.find((line, index) => index > 1 && line.includes(',')) ??
    meaningful.find((line, index) => index > 1 && !line.includes('@')) ??
    ''

  return { fullName, title, email, phone, website, linkedin, github, location }
}

function levelFromText(value: string): LanguageLevel {
  const text = value.toLowerCase()
  if (/natif|native|maternelle|mother tongue|c2/i.test(text)) return 'native'
  if (/avancé|advanced|c1|b2|fluent/i.test(text)) return 'advanced'
  if (/débutant|beginner|a1|a2|basic/i.test(text)) return 'beginner'
  return 'intermediate'
}

function parseExperiences(lines: string[]): Experience[] {
  return splitEntries(splitChunks(lines))
    .map((chunk) => {
      const dateIndex = chunk.findIndex(hasDate)
      const dates = dateIndex >= 0 ? extractDates(chunk[dateIndex]) : { start: '', end: '', current: false }
      const fields = entryFields(chunk.filter((_, index) => index !== dateIndex))
      if (!fields.first) return null
      return {
        id: uid(),
        position: fields.first,
        company: fields.second,
        location: fields.location,
        ...dates,
        description: fields.rest.join('\n'),
      } satisfies Experience
    })
    .filter((item): item is Experience => item !== null)
}

function parseEducation(lines: string[]): Education[] {
  return splitEntries(splitChunks(lines))
    .map((chunk) => {
      const dateIndex = chunk.findIndex(hasDate)
      const dates = dateIndex >= 0 ? extractDates(chunk[dateIndex]) : { start: '', end: '', current: false }
      const fields = entryFields(chunk.filter((_, index) => index !== dateIndex))
      if (!fields.first) return null
      return {
        id: uid(),
        degree: fields.first,
        school: fields.second,
        location: fields.location,
        start: dates.start,
        end: dates.end,
        description: fields.rest.join('\n'),
      } satisfies Education
    })
    .filter((item): item is Education => item !== null)
}

function parseSkills(lines: string[]): Skill[] {
  const skills: Skill[] = []
  for (const line of lines) {
    const cleaned = line.replace(/^[-•*–]\s*/, '').trim()
    if (!cleaned) continue
    const group = cleaned.match(/^([^:]{2,30})\s*:\s*(.+)$/)
    const category = group ? group[1].trim() : ''
    const values = group ? group[2] : cleaned
    for (const value of values.split(/[,|;•]/)) {
      const name = value.trim()
      if (name) skills.push({ id: uid(), name, category })
    }
  }
  return skills
}

function parseLanguages(lines: string[]): LanguageItem[] {
  const languages: LanguageItem[] = []
  for (const line of lines) {
    const cleaned = line.replace(/^[-•*–]\s*/, '').trim()
    if (!cleaned) continue
    const match = cleaned.match(/^([^:(-]{2,30})\s*(?:[:(–-]\s*)?(.+)?$/)
    if (!match) continue
    languages.push({
      id: uid(),
      name: match[1].trim(),
      level: levelFromText(match[2] ?? ''),
    })
  }
  return languages
}

function parseProjects(lines: string[]): Project[] {
  return splitChunks(lines)
    .map((chunk) => {
      const name = chunk[0]
      if (!name) return null
      const rest = chunk.slice(1)
      const link = rest.join(' ').match(/https?:\/\/[^\s]+/)?.[0] ?? ''
      return {
        id: uid(),
        name: name.replace(/^[-•*–]\s*/, ''),
        description: rest.join('\n').replace(link, '').trim(),
        link,
      } satisfies Project
    })
    .filter((item): item is Project => item !== null)
}

/** Pré-remplit le formulaire à partir du texte d'un CV importé. */
export function parseCVText(text: string, lang: Lang, current: CVData): CVData {
  const sections: Record<SectionKey, string[]> = {
    profile: [],
    experience: [],
    education: [],
    skills: [],
    languages: [],
    projects: [],
    interests: [],
    contact: [],
  }
  const header: string[] = []
  let active: SectionKey | null = null

  for (const line of text.split(/\r?\n/)) {
    const section = detectSection(line)
    if (section) {
      active = section
      continue
    }
    if (/^\s*$/.test(line)) {
      ;(active ? sections[active] : header).push('')
      continue
    }
    ;(active ? sections[active] : header).push(line.replace(/^[-•*–]\s*/, ''))
  }

  const details = parseHeader(header, lang)
  const experiences = parseExperiences(sections.experience)
  const education = parseEducation(sections.education)
  const skills = parseSkills(sections.skills)
  const languages = parseLanguages(sections.languages)
  const projects = parseProjects(sections.projects)
  const summary = sections.profile.join(' ').replace(/\s+/g, ' ').trim()
  const interests = sections.interests.join(' ').replace(/^[-•*–]\s*/, '').trim()

  return {
    ...current,
    personal: {
      fullName: details.fullName || current.personal.fullName,
      title: details.title || current.personal.title,
      email: details.email || current.personal.email,
      phone: details.phone || current.personal.phone,
      location: details.location || current.personal.location,
      website: details.website || current.personal.website,
      linkedin: details.linkedin || current.personal.linkedin,
      github: details.github || current.personal.github,
    },
    summary: summary || current.summary,
    experiences: experiences.length ? experiences : current.experiences,
    education: education.length ? education : current.education,
    skills: skills.length ? skills : current.skills,
    languages: languages.length ? languages : current.languages,
    projects: projects.length ? projects : current.projects,
    interests: interests || current.interests,
  }
}
