import type { Lang } from './i18n'

export type TemplateId = 'classic' | 'modern' | 'creative'
export type LanguageLevel = 'beginner' | 'intermediate' | 'advanced' | 'native'

export interface Personal {
  fullName: string
  title: string
  email: string
  phone: string
  location: string
  website: string
  linkedin: string
  github: string
}

export interface Experience {
  id: string
  company: string
  position: string
  location: string
  start: string
  end: string
  current: boolean
  description: string
}

export interface Education {
  id: string
  school: string
  degree: string
  location: string
  start: string
  end: string
  description: string
}

export interface Skill {
  id: string
  name: string
  category: string
}

export interface LanguageItem {
  id: string
  name: string
  level: LanguageLevel
}

export interface Project {
  id: string
  name: string
  description: string
  link: string
}

export interface Settings {
  template: TemplateId
  accent: string
}

export interface CVData {
  personal: Personal
  summary: string
  experiences: Experience[]
  education: Education[]
  skills: Skill[]
  languages: LanguageItem[]
  projects: Project[]
  interests: string
  settings: Settings
}

export const STORAGE_KEY = 'cv-studio-data'
export const LANG_KEY = 'cv-studio-lang'

export function uid(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10)
}

export const emptyCV: CVData = {
  personal: {
    fullName: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
  },
  summary: '',
  experiences: [],
  education: [],
  skills: [],
  languages: [],
  projects: [],
  interests: '',
  settings: {
    template: 'modern',
    accent: '#2563eb',
  },
}

export const sampleCV: CVData = {
  personal: {
    fullName: 'Camille Dupont',
    title: 'Développeuse web full-stack',
    email: 'camille.dupont@email.com',
    phone: '+33 6 12 34 56 78',
    location: 'Paris, France',
    website: 'https://camille-dupont.fr',
    linkedin: 'linkedin.com/in/camille-dupont',
    github: 'github.com/camille-dupont',
  },
  summary:
    'Développeuse web de 5 ans d’expérience, spécialisée en React et TypeScript. J’aime concevoir des interfaces claires, accessibles et performantes, et accompagner les équipes produit de la maquette à la mise en production.',
  experiences: [
    {
      id: uid(),
      company: 'Studio Nova',
      position: 'Développeuse front-end senior',
      location: 'Paris (hybride)',
      start: '2022-03',
      end: '',
      current: true,
      description:
        'Refonte de l’application client en React et TypeScript (+35 % de satisfaction).\nMise en place d’un système de composants partagé entre trois équipes.\nAccompagnement des développeurs juniors et revues de code.',
    },
    {
      id: uid(),
      company: 'Agence Latitude',
      position: 'Développeuse web',
      location: 'Lyon',
      start: '2019-09',
      end: '2022-02',
      current: false,
      description:
        'Création de sites vitrines et d’espaces client sur mesure.\nOptimisation des performances et du référencement des sites livrés.',
    },
  ],
  education: [
    {
      id: uid(),
      school: 'Université Paris-Saclay',
      degree: 'Master génie logiciel',
      location: 'Paris',
      start: '2017-09',
      end: '2019-06',
      description: 'Mention bien · Projet de fin d’études sur les architectures microservices.',
    },
  ],
  skills: [
    { id: uid(), name: 'React, TypeScript, JavaScript', category: 'Front-end' },
    { id: uid(), name: 'Node.js, PostgreSQL, API REST', category: 'Back-end' },
    { id: uid(), name: 'Git, Docker, CI/CD', category: 'Outils' },
    { id: uid(), name: 'Design system, accessibilité (RGAA)', category: 'Design' },
  ],
  languages: [
    { id: uid(), name: 'Français', level: 'native' },
    { id: uid(), name: 'Anglais', level: 'advanced' },
    { id: uid(), name: 'Espagnol', level: 'intermediate' },
  ],
  projects: [
    {
      id: uid(),
      name: 'Portfolio personnel',
      description:
        'Site vitrine réalisé en React avec un système de design interne et un score Lighthouse de 98.',
      link: 'https://camille-dupont.fr',
    },
  ],
  interests: 'Photographie, randonnée, contributions open source',
  settings: {
    template: 'modern',
    accent: '#2563eb',
  },
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

export function loadCV(): CVData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyCV
    const saved = JSON.parse(raw) as Partial<CVData>
    return {
      personal: { ...emptyCV.personal, ...saved.personal },
      summary: saved.summary ?? '',
      experiences: asArray<Experience>(saved.experiences).map((item) => ({
        ...item,
        id: item.id || uid(),
      })),
      education: asArray<Education>(saved.education).map((item) => ({
        ...item,
        id: item.id || uid(),
      })),
      skills: asArray<Skill>(saved.skills).map((item) => ({ ...item, id: item.id || uid() })),
      languages: asArray<LanguageItem>(saved.languages).map((item) => ({
        ...item,
        id: item.id || uid(),
      })),
      projects: asArray<Project>(saved.projects).map((item) => ({ ...item, id: item.id || uid() })),
      interests: saved.interests ?? '',
      settings: { ...emptyCV.settings, ...saved.settings },
    }
  } catch {
    return emptyCV
  }
}

export function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    return saved === 'en' ? 'en' : 'fr'
  } catch {
    return 'fr'
  }
}

export function formatMonth(value: string, lang: Lang): string {
  if (!value) return ''
  const [year, month] = value.split('-').map(Number)
  if (!year || !month || month < 1 || month > 12) return value
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1))
}
