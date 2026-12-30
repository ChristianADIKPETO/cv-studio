import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChatPanel } from './components/ChatPanel'
import { Header } from './components/Header'
import { ImportModal } from './components/ImportModal'
import { PreviewPanel } from './components/PreviewPanel'
import { Stepper } from './components/Stepper'
import { EducationStep } from './components/steps/EducationStep'
import { ExperienceStep } from './components/steps/ExperienceStep'
import { ExtraStep } from './components/steps/ExtraStep'
import { PersonalStep } from './components/steps/PersonalStep'
import { SkillsStep } from './components/steps/SkillsStep'
import type { TFunction } from './components/steps/types'
import {
  emptyCV,
  LANG_KEY,
  loadCV,
  loadLang,
  sampleCV,
  STORAGE_KEY,
  type CVData,
} from './data'
import { interpolate, translate, type Lang, type TranslationKey } from './i18n'
import { analyzeCVText } from './lib/analyzer'
import type { ChatContext } from './lib/chat'
import { parseCVText } from './lib/parser'
import { cvToText } from './lib/serialize'

const steps: TranslationKey[] = ['step1', 'step2', 'step3', 'step4', 'step5']
type MobileView = 'form' | 'preview'

export default function App() {
  const [data, setData] = useState<CVData>(loadCV)
  const [lang, setLang] = useState<Lang>(loadLang)
  const [step, setStep] = useState(0)
  const [mobileView, setMobileView] = useState<MobileView>('form')
  const [importOpen, setImportOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [sourceText, setSourceText] = useState('')
  const [sourceName, setSourceName] = useState('')

  const t: TFunction = useCallback((key) => translate(lang, key), [lang])
  const analysis = useMemo(
    () => (sourceText.trim() ? analyzeCVText(sourceText, lang) : null),
    [sourceText, lang],
  )

  const chatContext = useMemo<ChatContext>(
    () => ({
      cvText: sourceText.trim() || cvToText(data, (key) => translate(lang, key)),
      analysis,
      fullName: data.personal.fullName,
      jobTitle: data.personal.title,
    }),
    [sourceText, data, lang, analysis],
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Le stockage peut être indisponible (mode privé) : l'application reste utilisable.
    }
  }, [data])

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // Voir ci-dessus.
    }
    document.documentElement.lang = lang
  }, [lang])

  const handleReset = () => {
    if (window.confirm(t('resetConfirm'))) {
      setData(structuredClone(emptyCV))
      setStep(0)
      setSourceText('')
      setSourceName('')
    }
  }

  const handleExample = () => {
    if (data.personal.fullName && !window.confirm(t('exampleConfirm'))) return
    setData(structuredClone(sampleCV))
    setStep(0)
  }

  const handlePrefill = () => {
    if (!sourceText.trim()) return
    if (!window.confirm(t('prefillConfirm'))) return
    setData(parseCVText(sourceText, lang, data))
    setStep(0)
    setImportOpen(false)
    setMobileView('form')
  }

  const stepProps = { data, setData, t, lang }

  return (
    <div className="app-shell">
      <Header
        lang={lang}
        t={t}
        onLangChange={setLang}
        onReset={handleReset}
        onExample={handleExample}
        onImport={() => setImportOpen(true)}
        onChat={() => setChatOpen(true)}
      />

      <div className="mobile-tabs no-print">
        <button
          type="button"
          className={mobileView === 'form' ? 'is-active' : ''}
          onClick={() => setMobileView('form')}
        >
          {t('form')}
        </button>
        <button
          type="button"
          className={mobileView === 'preview' ? 'is-active' : ''}
          onClick={() => setMobileView('preview')}
        >
          {t('preview')}
        </button>
      </div>

      <div className={`stepper-wrap no-print${mobileView === 'preview' ? ' is-mobile-hidden' : ''}`}>
        <Stepper labels={steps} current={step} t={t} onSelect={setStep} />
      </div>

      <div className="app-main">
        <section className={`form-panel${mobileView === 'preview' ? ' is-mobile-hidden' : ''}`}>
          <div className="form-scroll">
            {step === 0 && <PersonalStep {...stepProps} />}
            {step === 1 && <ExperienceStep {...stepProps} />}
            {step === 2 && <EducationStep {...stepProps} />}
            {step === 3 && <SkillsStep {...stepProps} />}
            {step === 4 && <ExtraStep {...stepProps} />}

            <footer className="form-nav no-print">
              <button
                type="button"
                className="button button--ghost"
                disabled={step === 0}
                onClick={() => setStep((current) => current - 1)}
              >
                ← {t('prev')}
              </button>
              <span className="form-nav__progress">
                {interpolate(t('stepOf'), { n: step + 1, total: steps.length })}
              </span>
              <button
                type="button"
                className="button button--primary"
                disabled={step === steps.length - 1}
                onClick={() => setStep((current) => current + 1)}
              >
                {t('next')} →
              </button>
            </footer>
          </div>
        </section>

        <div className={`preview-column${mobileView === 'form' ? ' is-mobile-hidden' : ''}`}>
          <PreviewPanel data={data} setData={setData} t={t} lang={lang} />
        </div>
      </div>

      <footer className="app-footer no-print">
        <p>{t('privacy')}</p>
      </footer>

      {importOpen && (
        <ImportModal
          t={t}
          lang={lang}
          analysis={analysis}
          sourceName={sourceName}
          onAnalyzed={(text, name) => {
            setSourceText(text)
            setSourceName(name)
          }}
          onPrefill={handlePrefill}
          onAskAssistant={() => {
            setImportOpen(false)
            setChatOpen(true)
          }}
          onClose={() => setImportOpen(false)}
        />
      )}

      {chatOpen && (
        <div
          className="chat-backdrop no-print"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setChatOpen(false)
          }}
        >
          <ChatPanel t={t} lang={lang} context={chatContext} onClose={() => setChatOpen(false)} />
        </div>
      )}
    </div>
  )
}
