import { useRef, useState } from 'react'
import type { AnalysisResult } from '../lib/analyzer'
import { readCVFile } from '../lib/importer'
import { interpolate, type Lang } from '../i18n'
import type { TFunction } from './steps/types'

interface ImportModalProps {
  t: TFunction
  lang: Lang
  analysis: AnalysisResult | null
  sourceName: string
  onAnalyzed: (text: string, name: string) => void
  onPrefill: () => void
  onAskAssistant: () => void
  onClose: () => void
}

export function ImportModal({
  t,
  analysis,
  sourceName,
  onAnalyzed,
  onPrefill,
  onAskAssistant,
  onClose,
}: ImportModalProps) {
  const [text, setText] = useState('')
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const handleFile = async (file?: File) => {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const document = await readCVFile(file)
      setText(document.text)
      onAnalyzed(document.text, document.name)
    } catch {
      setError(t('importError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop no-print"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal modal--import" role="dialog" aria-modal="true" aria-label={t('importTitle')}>
        <header className="modal__head">
          <div>
            <h2>{t('importTitle')}</h2>
            <p>{t('importHint')}</p>
          </div>
          <button type="button" className="icon-button" title={t('close')} aria-label={t('close')} onClick={onClose}>
            ×
          </button>
        </header>

        <div className="modal__body">
          <div
            className={`dropzone${dragging ? ' is-dragging' : ''}`}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              void handleFile(event.dataTransfer.files[0])
            }}
          >
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,text/plain"
              hidden
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
            <button type="button" className="dropzone__button" onClick={() => fileInput.current?.click()}>
              <span className="dropzone__icon" aria-hidden="true">↥</span>
              <strong>{dragging ? t('dropActive') : t('importDrop')}</strong>
              <small>{t('importFormats')}</small>
            </button>
          </div>

          {sourceName && <p className="file-badge">{interpolate(t('fileLoaded'), { name: sourceName })}</p>}
          {error && <p className="error-note">{error}</p>}

          <div className="field">
            <label htmlFor="import-paste">{t('importPasteLabel')}</label>
            <textarea
              id="import-paste"
              rows={6}
              value={text}
              placeholder={t('importPastePlaceholder')}
              onChange={(event) => setText(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="button button--primary button--wide"
            disabled={!text.trim() || busy}
            onClick={() => onAnalyzed(text, sourceName || 'Texte collé')}
          >
            {busy ? t('analyzing') : t('analyze')}
          </button>

          {analysis && (
            <section className="report">
              <h3>{t('reportTitle')}</h3>
              <div className="report__score">
                <span>{t('score')}</span>
                <strong>{analysis.score}/100</strong>
                <div className="score-bar">
                  <span style={{ width: `${analysis.score}%` }} />
                </div>
              </div>

              <div className="report__grid">
                <div className="report-list">
                  <h4 className="report-list__title report-list__title--good">✓ {t('strengths')}</h4>
                  <ul>
                    {analysis.strengths.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="report-list">
                  <h4 className="report-list__title report-list__title--bad">! {t('weaknesses')}</h4>
                  <ul>
                    {analysis.weaknesses.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="report-list">
                <h4 className="report-list__title">→ {t('suggestions')}</h4>
                <ol>
                  {analysis.suggestions.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ol>
              </div>

              <div className="stat-chips">
                <span>{t('statWords')} : <strong>{analysis.stats.words}</strong></span>
                <span>{t('statBullets')} : <strong>{analysis.stats.bullets}</strong></span>
                <span>{t('statDates')} : <strong>{analysis.stats.dates}</strong></span>
                <span>{t('statLinks')} : <strong>{analysis.stats.links}</strong></span>
              </div>

              <div className="report__actions">
                <button type="button" className="button button--ghost" onClick={onPrefill}>
                  {t('prefill')}
                </button>
                <button type="button" className="button button--primary" onClick={onAskAssistant}>
                  {t('askAssistant')}
                </button>
              </div>
            </section>
          )}

          {!analysis && <p className="empty-note">{t('noAnalysis')}</p>}
        </div>
      </div>
    </div>
  )
}
