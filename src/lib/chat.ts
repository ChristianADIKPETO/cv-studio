import type { AppConfig, MLCEngine } from '@mlc-ai/web-llm'
import type { AnalysisResult } from './analyzer'
import type { Lang } from '../i18n'

export interface ChatModel {
  id: string
  name: string
  size: string
}

export const chatModels: ChatModel[] = [
  { id: 'Llama-3.2-1B-Instruct-q4f32_1-MLC', name: 'Llama 3.2 1B', size: '~800 Mo' },
  { id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC', name: 'Qwen 2.5 0.5B', size: '~400 Mo' },
  { id: 'Phi-3.5-mini-instruct-q4f16_1-MLC', name: 'Phi 3.5 mini', size: '~2 Go' },
]

export const DEFAULT_MODEL_ID = chatModels[0].id

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatContext {
  cvText: string
  analysis: AnalysisResult | null
  fullName: string
  jobTitle: string
}

let engine: MLCEngine | null = null
let loadedModelId: string | null = null

export function webGpuAvailable(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator
}

export async function loadEngine(
  modelId: string,
  onProgress: (progress: number, text: string) => void,
  appConfig?: AppConfig,
): Promise<MLCEngine> {
  if (engine && loadedModelId === modelId) return engine
  if (engine) {
    await engine.unload()
    engine = null
    loadedModelId = null
  }

  const webllm = await import('@mlc-ai/web-llm')
  loadedModelId = modelId
  try {
    engine = await webllm.CreateMLCEngine(modelId, {
      ...(appConfig ? { appConfig } : {}),
      initProgressCallback: (report) => onProgress(report.progress, report.text),
    })
    return engine
  } catch (error) {
    loadedModelId = null
    throw error
  }
}

function systemPrompt(context: ChatContext, lang: Lang): string {
  const language = lang === 'fr' ? 'français' : 'English'
  const analysis = context.analysis
  const summary = analysis
    ? `Score: ${analysis.score}/100. Forces: ${analysis.strengths.join(' | ')}. Faiblesses: ${analysis.weaknesses.join(' | ')}. Conseils: ${analysis.suggestions.join(' | ')}.`
    : 'Aucune analyse disponible.'

  return [
    `Tu es un coach de CV bienveillant et précis. Réponds toujours en ${language}.`,
    'Sois concis (5 lignes maximum) et donne des conseils concrets et applicables.',
    `Profil: ${context.fullName || 'inconnu'}, ${context.jobTitle || 'poste inconnu'}.`,
    `Analyse du CV: ${summary}`,
    'CV (extrait):',
    context.cvText.slice(0, 8000) || '(vide)',
  ].join('\n')
}

export async function askEngine(
  activeEngine: MLCEngine,
  messages: ChatMessage[],
  context: ChatContext,
  lang: Lang,
): Promise<string> {
  const response = await activeEngine.chat.completions.create({
    messages: [
      { role: 'system', content: systemPrompt(context, lang) },
      ...messages.map((message) => ({ role: message.role, content: message.content })),
    ],
    temperature: 0.4,
    max_tokens: 350,
  })
  return response.choices[0]?.message?.content?.trim() ?? ''
}

function bullet(items: string[], empty: string): string {
  return items.length ? items.map((item) => `• ${item}`).join('\n') : empty
}

/** Assistant intégré, sans modèle : répond à partir de l'analyse et des données du CV. */
export function localAnswer(question: string, context: ChatContext, lang: Lang): string {
  const q = question.toLowerCase()
  const analysis = context.analysis
  const fr = lang === 'fr'

  if (/bonjour|salut|coucou|hello|hi\b|hey/.test(q)) {
    return fr
      ? 'Bonjour ! Je peux commenter la forme de votre CV, ses points forts et ses défauts, ou vous proposer une reformulation. Que voulez-vous améliorer ?'
      : 'Hello! I can review your CV, its strengths and weaknesses, or suggest a rewrite. What would you like to improve?'
  }

  if (/score|note|évaluation|evaluation|rating|global/.test(q)) {
    if (!analysis) return fr ? "Importez ou analysez d'abord un CV pour obtenir un score." : 'Import or analyze a CV first to get a score.'
    return fr
      ? `Score actuel : ${analysis.score}/100.\n${analysis.strengths.length} points forts et ${analysis.weaknesses.length} points à améliorer.\n${analysis.suggestions[0] ?? ''}`
      : `Current score: ${analysis.score}/100.\n${analysis.strengths.length} strengths and ${analysis.weaknesses.length} areas to improve.\n${analysis.suggestions[0] ?? ''}`
  }

  if (/qualité|qualite|force|point fort|strength|bien|réussi/.test(q)) {
    if (!analysis) return fr ? 'Aucune analyse disponible pour le moment.' : 'No analysis available yet.'
    return fr
      ? `Points forts détectés :\n${bullet(analysis.strengths, '• Aucun point fort évident pour le moment.')}`
      : `Strengths found:\n${bullet(analysis.strengths, '• No obvious strength yet.')}`
  }

  if (/défaut|defaut|faiblesse|point faible|weakness|manque|problème|problem|améliorer|ameliorer/.test(q)) {
    if (!analysis) return fr ? 'Aucune analyse disponible pour le moment.' : 'No analysis available yet.'
    return fr
      ? `Points à améliorer :\n${bullet(analysis.weaknesses, '• Rien de bloquant détecté.')}`
      : `Areas to improve:\n${bullet(analysis.weaknesses, '• Nothing blocking detected.')}`
  }

  if (/conseil|suggest|recommand|recommend|amélior|amelior|comment faire|what should/.test(q)) {
    if (!analysis) return fr ? 'Importez un CV pour recevoir des conseils ciblés.' : 'Import a CV to get tailored advice.'
    return fr
      ? `Conseils prioritaires :\n${bullet(analysis.suggestions, '• Continuez ainsi.')}`
      : `Priority tips:\n${bullet(analysis.suggestions, '• Keep it up.')}`
  }

  if (/reformul|formuler|rewrite|phrase|puce|bullet|verbe/.test(q)) {
    return fr
      ? 'Exemple de reformulation :\n• Avant : « Responsable de la refonte du site ».\n• Après : « Piloté la refonte du site en React, réduisant le temps de chargement de 35 %. »\nAppliquez la même structure : verbe d’action + ce que vous avez fait + résultat chiffré.'
      : 'Rewrite example:\n• Before: “Responsible for the website redesign”.\n• After: “Led the React redesign, cutting load time by 35%.”\nUse the same pattern: action verb + what you did + quantified result.'
  }

  if (/compétence|competence|skill|mot.clé|keyword/.test(q)) {
    return fr
      ? 'Reprenez les mots-clés exacts de l’offre d’emploi dans votre section compétences, puis donnez un exemple concret pour les trois plus importants.'
      : 'Mirror the exact keywords from the job description in your skills section, then give a concrete example for the three most important ones.'
  }

  if (/expérience|experience|poste|job/.test(q)) {
    return fr
      ? 'Pour chaque expérience : une ligne contexte, puis 3 puces avec verbe d’action et résultat chiffré. Commencez par le poste le plus récent.'
      : 'For each role: one context line, then 3 bullets with an action verb and a quantified result. Start with the most recent role.'
  }

  if (/contact|email|e-mail|téléphone|telephone|phone|lien|link/.test(q)) {
    const missing: string[] = []
    if (!context.cvText.includes('@')) missing.push(fr ? 'e-mail' : 'email')
    if (!/\+?\d[\d\s.-]{7,}/.test(context.cvText)) missing.push(fr ? 'téléphone' : 'phone')
    if (!/linkedin|github|https?:/i.test(context.cvText)) missing.push(fr ? 'lien LinkedIn ou portfolio' : 'LinkedIn or portfolio link')
    return missing.length
      ? fr
        ? `Il manque : ${missing.join(', ')}.`
        : `Missing: ${missing.join(', ')}.`
      : fr
        ? 'Vos coordonnées semblent complètes.'
        : 'Your contact details look complete.'
  }

  if (/merci|thanks|thank/.test(q)) {
    return fr ? 'Avec plaisir ! Dites-moi si vous voulez travailler une section en particulier.' : 'You’re welcome! Tell me if you want to work on a specific section.'
  }

  return fr
    ? `Je peux vous aider sur : les points forts, les défauts, les reformulations de puces, les compétences ou les coordonnées.${analysis ? ` Votre score actuel est de ${analysis.score}/100.` : ''}`
    : `I can help with: strengths, weaknesses, bullet rewrites, skills or contact details.${analysis ? ` Your current score is ${analysis.score}/100.` : ''}`
}
