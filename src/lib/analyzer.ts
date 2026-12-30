import type { Lang } from '../i18n'

export interface AnalysisStats {
  words: number
  bullets: number
  emails: number
  phones: number
  dates: number
  links: number
}

export interface AnalysisResult {
  score: number
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
  stats: AnalysisStats
}

type Message = { fr: string; en: string }
type CheckType = 'strength' | 'weakness'

interface AnalysisContext extends AnalysisStats {
  lower: string
  hasSummary: boolean
  hasExperience: boolean
  hasEducation: boolean
  hasSkills: boolean
  actionVerbs: number
  quantified: number
  vagueTerms: number
  firstPerson: number
  uppercaseRatio: number
  longLines: number
}

interface Check {
  type: CheckType
  message: Message
  test: (ctx: AnalysisContext) => boolean
}

const actionVerbsFr = [
  'développé', 'developpe', 'conçu', 'concu', 'géré', 'gere', 'piloté', 'pilote',
  'optimisé', 'optimise', 'créé', 'cree', 'refonte', 'dirigé', 'dirige', 'livré', 'livre',
  'automatise', 'amélioré', 'ameliore', 'réduit', 'reduit', 'augmenté', 'augmente',
]
const actionVerbsEn = [
  'developed', 'built', 'designed', 'led', 'managed', 'optimized', 'optimized',
  'created', 'delivered', 'reduced', 'increased', 'shipped', 'implemented', 'launched',
]
const vagueFr = ['responsable de', 'participation à', 'participé à', 'aide à', 'en charge de', 'tasks']
const vagueEn = ['responsible for', 'helped with', 'assisted with', 'participated in', 'in charge of']

function countMatches(text: string, pattern: RegExp): number {
  return (text.match(pattern) ?? []).length
}

function buildContext(text: string): AnalysisContext {
  const lower = text.toLowerCase()
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  const words = countMatches(text, /\b[\p{L}\p{N}’'-]+\b/gu)
  const letters = countMatches(text, /[\p{L}]/gu)
  const uppercase = countMatches(text, /[A-ZÀ-Ý]/g)

  return {
    lower,
    words,
    bullets: lines.filter((line) => /^[-•*–]\s+/.test(line)).length,
    emails: countMatches(lower, /[\w.+-]+@[\w-]+\.[\w.-]+/g),
    phones: countMatches(text, /(?:\+\d[\d\s().-]{7,}\d)|\b0[1-9](?:[\s.-]?\d{2}){4}\b/g),
    dates: countMatches(text, /\b(?:19|20)\d{2}\b|\b(?:0?[1-9]|1[0-2])[/.-](?:19|20)\d{2}\b/g),
    links: countMatches(lower, /https?:\/\/|www\.|linkedin\.com|github\.com/g),
    hasSummary: ['profil', 'résumé', 'profile', 'summary', 'à propos', 'about'].some((word) => lower.includes(word)),
    hasExperience: ['expérience', 'experience', 'emploi', 'work history'].some((word) => lower.includes(word)),
    hasEducation: ['formation', 'education', 'diplôme', 'degree'].some((word) => lower.includes(word)),
    hasSkills: ['compétence', 'skill'].some((word) => lower.includes(word)),
    actionVerbs:
      actionVerbsFr.reduce((sum, verb) => sum + countMatches(lower, new RegExp(`\\b${verb}\\b`, 'g')), 0) +
      actionVerbsEn.reduce((sum, verb) => sum + countMatches(lower, new RegExp(`\\b${verb}\\b`, 'g')), 0),
    quantified: countMatches(
      lower,
      /\b\d{1,3}\s?%|\b\d+\s?(?:ans|années|years|clients|projets|projects|personnes|users|utilisateurs|collaborateurs|€|\$)\b/g,
    ),
    vagueTerms:
      vagueFr.reduce((sum, term) => sum + countMatches(lower, new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')), 0) +
      vagueEn.reduce((sum, term) => sum + countMatches(lower, new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')), 0),
    firstPerson: countMatches(text, /\b(?:je|moi|j'|I)\b/gi),
    uppercaseRatio: letters > 0 ? uppercase / letters : 0,
    longLines: lines.filter((line) => line.length > 300).length,
  }
}

const checks: Check[] = [
  {
    type: 'strength',
    message: {
      fr: 'Longueur bien dosée : le CV est ni trop court ni trop long.',
      en: 'Well-sized CV: neither too short nor too long.',
    },
    test: (ctx) => ctx.words >= 250 && ctx.words <= 700,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Le CV est très court : il manque sûrement des détails sur tes expériences.',
      en: 'The CV is very short: details about your experience are likely missing.',
    },
    test: (ctx) => ctx.words > 0 && ctx.words < 180,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Le CV est trop long : un recruteur lit rarement plus de deux pages.',
      en: 'The CV is too long: recruiters rarely read more than two pages.',
    },
    test: (ctx) => ctx.words > 900,
  },
  {
    type: 'strength',
    message: { fr: 'Une adresse e-mail est présente.', en: 'An email address is present.' },
    test: (ctx) => ctx.emails > 0,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Aucune adresse e-mail détectée : ajoute-en une professionnelle.',
      en: 'No email address found: add a professional one.',
    },
    test: (ctx) => ctx.emails === 0,
  },
  {
    type: 'strength',
    message: { fr: 'Un numéro de téléphone est indiqué.', en: 'A phone number is provided.' },
    test: (ctx) => ctx.phones > 0,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Aucun numéro de téléphone détecté.',
      en: 'No phone number detected.',
    },
    test: (ctx) => ctx.phones === 0,
  },
  {
    type: 'strength',
    message: {
      fr: 'Des liens (site, LinkedIn, GitHub) sont présents.',
      en: 'Links (website, LinkedIn, GitHub) are present.',
    },
    test: (ctx) => ctx.links > 0,
  },
  {
    type: 'strength',
    message: {
      fr: 'Une section profil ou résumé introduce le CV.',
      en: 'A profile or summary section introduces the CV.',
    },
    test: (ctx) => ctx.hasSummary,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Aucune section profil ou résumé : ajoute 3 lignes pour accrocher le lecteur.',
      en: 'No profile or summary section: add 3 lines to hook the reader.',
    },
    test: (ctx) => !ctx.hasSummary,
  },
  {
    type: 'strength',
    message: {
      fr: 'Les sections expérience et formation sont identifiables.',
      en: 'Experience and education sections are identifiable.',
    },
    test: (ctx) => ctx.hasExperience && ctx.hasEducation,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Une section clé manque (expérience, formation ou compétences).',
      en: 'A key section is missing (experience, education or skills).',
    },
    test: (ctx) => !ctx.hasExperience || !ctx.hasEducation || !ctx.hasSkills,
  },
  {
    type: 'strength',
    message: {
      fr: 'Des résultats chiffrés sont présents, ce qui rend l’impact concret.',
      en: 'Quantified results are present, which makes the impact concrete.',
    },
    test: (ctx) => ctx.quantified >= 2,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Peu de résultats chiffrés : ajoute des pourcentages, des délais ou des volumes.',
      en: 'Few quantified results: add percentages, timeframes or volumes.',
    },
    test: (ctx) => ctx.quantified < 2,
  },
  {
    type: 'strength',
    message: {
      fr: 'Le vocabulaire utilise des verbes d’action.',
      en: 'The wording uses action verbs.',
    },
    test: (ctx) => ctx.actionVerbs >= 3,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Les verbes d’action sont rares : commence tes puces par « conçu », « piloté », « optimisé »…',
      en: 'Action verbs are rare: start your bullets with “designed”, “led”, “optimized”…',
    },
    test: (ctx) => ctx.actionVerbs < 3,
  },
  {
    type: 'strength',
    message: {
      fr: 'La mise en page utilise des puces, ce qui facilite la lecture.',
      en: 'The layout uses bullet points, which makes reading easier.',
    },
    test: (ctx) => ctx.bullets >= 5,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Peu de puces : découpe les paragraphes en listes courtes.',
      en: 'Few bullet points: split paragraphs into short lists.',
    },
    test: (ctx) => ctx.bullets < 5,
  },
  {
    type: 'strength',
    message: {
      fr: 'Les dates sont présentes et permettent de situer ton parcours.',
      en: 'Dates are present and help place your career path.',
    },
    test: (ctx) => ctx.dates >= 2,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Les dates sont peu visibles : précise les mois et années de chaque expérience.',
      en: 'Dates are hard to find: specify months and years for each role.',
    },
    test: (ctx) => ctx.dates < 2,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Des tournures vagues (« responsable de », « participation à ») affaiblissent l’impact.',
      en: 'Vague phrasing (“responsible for”, “helped with”) weakens the impact.',
    },
    test: (ctx) => ctx.vagueTerms >= 2,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Le « je » est trop présent : préfère des phrases nominales et des verbes à l’infinitif.',
      en: '“I” is used too often: prefer noun phrases and action verbs.',
    },
    test: (ctx) => ctx.firstPerson > 4,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Trop de majuscules : cela donne une impression de cri et nuit à la lisibilité.',
      en: 'Too many capital letters: it looks like shouting and hurts readability.',
    },
    test: (ctx) => ctx.uppercaseRatio > 0.3,
  },
  {
    type: 'weakness',
    message: {
      fr: 'Certains paragraphes sont très longs : aère-les avec des puces.',
      en: 'Some paragraphs are very long: break them up with bullets.',
    },
    test: (ctx) => ctx.longLines > 0,
  },
]

function suggestionsFor(ctx: AnalysisContext, lang: Lang): string[] {
  const fr: string[] = []
  const en: string[] = []

  if (ctx.quantified < 2) {
    fr.push('Remplace une responsabilité par un résultat : « +25 % de trafic », « 10 jours gagnés par mois ».')
    en.push('Replace a responsibility with a result: “+25% traffic”, “10 days saved per month”.')
  }
  if (ctx.bullets < 5) {
    fr.push('Transforme tes plus longues phrases en 3 puces commençant par un verbe.')
    en.push('Turn your longest sentences into 3 bullets starting with an action verb.')
  }
  if (!ctx.hasSummary) {
    fr.push('Ajoute un profil de 3 lignes avec ton métier, ton expérience et ta spécialité.')
    en.push('Add a 3-line profile with your role, experience and specialty.')
  }
  if (ctx.words < 180) {
    fr.push('Développe chaque expérience avec le contexte, l’action et le résultat.')
    en.push('Expand each role with context, action and outcome.')
  }
  if (ctx.dates < 2) {
    fr.push('Indique « MM/AAAA » pour chaque expérience et formation.')
    en.push('Use “MM/YYYY” for each role and degree.')
  }
  if (!ctx.links) {
    fr.push('Ajoute ton profil LinkedIn ou un lien vers ton portfolio.')
    en.push('Add your LinkedIn profile or a link to your portfolio.')
  }
  fr.push('Fais correspondre les mots-clés du CV avec ceux de l’offre d’emploi visée.')
  en.push('Match the CV keywords with the ones in the job description you are targeting.')

  return (lang === 'fr' ? fr : en).slice(0, 5)
}

export function analyzeCVText(text: string, lang: Lang): AnalysisResult {
  const ctx = buildContext(text)
  const strengths: string[] = []
  const weaknesses: string[] = []

  for (const check of checks) {
    if (!check.test(ctx)) continue
    const message = check.message[lang]
    if (check.type === 'strength') strengths.push(message)
    else weaknesses.push(message)
  }

  let score = 55 + strengths.length * 6 - weaknesses.length * 7
  if (ctx.words >= 250 && ctx.words <= 700) score += 5
  if (ctx.words < 180) score -= 8
  if (ctx.words > 900) score -= 6
  score = Math.max(15, Math.min(98, Math.round(score)))

  return {
    score,
    strengths,
    weaknesses,
    suggestions: suggestionsFor(ctx, lang),
    stats: {
      words: ctx.words,
      bullets: ctx.bullets,
      emails: ctx.emails,
      phones: ctx.phones,
      dates: ctx.dates,
      links: ctx.links,
    },
  }
}
