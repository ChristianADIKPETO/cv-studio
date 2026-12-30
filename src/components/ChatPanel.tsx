import { useEffect, useRef, useState } from 'react'
import type { MLCEngine } from '@mlc-ai/web-llm'
import { interpolate, type Lang } from '../i18n'
import {
  askEngine,
  chatModels,
  DEFAULT_MODEL_ID,
  loadEngine,
  localAnswer,
  webGpuAvailable,
  type ChatContext,
  type ChatMessage,
} from '../lib/chat'
import {
  appConfigFromLocal,
  availableModels,
  getLocalModelConfig,
  type LocalModelConfig,
} from '../lib/localModel'
import type { TFunction } from './steps/types'

interface ChatPanelProps {
  t: TFunction
  lang: Lang
  context: ChatContext
  onClose: () => void
}

const CHAT_KEY = 'cv-studio-chat'

function loadMessages(fallback: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[]
      if (Array.isArray(parsed) && parsed.length) return parsed.slice(-40)
    }
  } catch {
    // Stockage indisponible : on repart avec un message d'accueil.
  }
  return [{ role: 'assistant', content: fallback }]
}

export function ChatPanel({ t, lang, context, onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages(t('chatIntro')))
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'local' | 'ai'>('local')
  const [modelId, setModelId] = useState(DEFAULT_MODEL_ID)
  const [progress, setProgress] = useState(0)
  const [notice, setNotice] = useState(() => (webGpuAvailable() ? '' : t('aiUnavailable')))
  const [engine, setEngine] = useState<MLCEngine | null>(null)
  const [localConfig, setLocalConfig] = useState<LocalModelConfig | null>(null)
  const models = availableModels(chatModels, localConfig)
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    void getLocalModelConfig().then((config) => {
      if (!active || !config) return
      setLocalConfig(config)
      if (!config.models.some((model) => model.id === DEFAULT_MODEL_ID) && config.models[0]) {
        setModelId(config.models[0].id)
      }
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-40)))
    } catch {
      // Stockage indisponible : la conversation reste en mémoire.
    }
  }, [messages])

  const enableAI = async (id: string) => {
    if (!webGpuAvailable()) {
      setNotice(t('aiUnavailable'))
      return
    }
    setBusy(true)
    setNotice('')
    setProgress(0)
    try {
      const instance = await loadEngine(
        id,
        (value) => setProgress(value),
        localConfig ? appConfigFromLocal(localConfig) : undefined,
      )
      setEngine(instance)
      setMode('ai')
    } catch {
      setNotice(t('aiError'))
      setMode('local')
    } finally {
      setBusy(false)
    }
  }

  const send = async () => {
    const question = input.trim()
    if (!question || busy) return

    const next: ChatMessage[] = [...messages, { role: 'user', content: question }]
    setMessages(next)
    setInput('')
    setBusy(true)

    try {
      const answer =
        mode === 'ai' && engine
          ? await askEngine(engine, next, context, lang)
          : localAnswer(question, context, lang)
      setMessages((current) => [...current, { role: 'assistant', content: answer || t('aiError') }])
    } catch {
      setMode('local')
      setNotice(t('aiError'))
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: localAnswer(question, context, lang) },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="chat-panel no-print">
      <header className="chat-panel__head">
        <div>
          <h2>{t('chatTitle')}</h2>
          <p>{t('chatSubtitle')}</p>
        </div>
        <button type="button" className="icon-button" title={t('close')} aria-label={t('close')} onClick={onClose}>
          ×
        </button>
      </header>

      <div className="chat-settings">
        <div className="chat-settings__row">
          <label htmlFor="chat-model">{t('model')}</label>
          <select
            id="chat-model"
            value={modelId}
            disabled={busy}
            onChange={(event) => {
              const id = event.target.value
              setModelId(id)
              if (mode === 'ai') void enableAI(id)
            }}
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} ({model.size})
              </option>
            ))}
          </select>
        </div>

        {mode === 'ai' ? (
          <div className="chat-status chat-status--ok">
            <span className="saved-badge__dot" />
            {t('aiReady')}
          </div>
        ) : (
          <button type="button" className="button button--primary button--wide" disabled={busy} onClick={() => void enableAI(modelId)}>
            {busy && progress > 0 ? interpolate(t('aiLoading'), { progress: Math.round(progress * 100) }) : t('enableAI')}
          </button>
        )}

        {mode === 'local' && <p className="chat-note">{localConfig ? t('portableMode') : t('aiNote')}</p>}
        {notice && <p className="error-note">{notice}</p>}
      </div>

      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} className={`chat-message chat-message--${message.role}`}>
            <span className="chat-message__avatar" aria-hidden="true">
              {message.role === 'user' ? '👤' : '✦'}
            </span>
            <div className="chat-message__bubble">{message.content}</div>
          </div>
        ))}
        {busy && mode === 'ai' && <p className="chat-thinking">{t('thinking')}</p>}
        <div ref={bottom} />
      </div>

      <div className="chat-composer">
        <textarea
          rows={2}
          value={input}
          placeholder={t('chatPlaceholder')}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              void send()
            }
          }}
        />
        <button type="button" className="button button--primary" disabled={busy || !input.trim()} onClick={() => void send()}>
          {t('send')}
        </button>
        <button type="button" className="button button--ghost" onClick={() => setMessages([{ role: 'assistant', content: t('chatIntro') }])}>
          {t('clearChat')}
        </button>
      </div>
    </div>
  )
}
