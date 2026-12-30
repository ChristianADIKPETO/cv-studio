import type { Dispatch, SetStateAction } from 'react'
import type { CVData, TemplateId } from '../data'
import type { TranslationKey } from '../i18n'
import { CvDocument } from './CvDocument'
import type { TFunction } from './steps/types'

interface PreviewPanelProps {
  data: CVData
  setData: Dispatch<SetStateAction<CVData>>
  t: TFunction
  lang: 'fr' | 'en'
}

const templates: { id: TemplateId; label: TranslationKey }[] = [
  { id: 'classic', label: 'templateClassic' },
  { id: 'modern', label: 'templateModern' },
  { id: 'creative', label: 'templateCreative' },
]

const swatches = ['#2563eb', '#0f766e', '#7c3aed', '#dc2626', '#1f2937', '#c2410c']

export function PreviewPanel({ data, setData, t, lang }: PreviewPanelProps) {
  const setTemplate = (template: TemplateId) =>
    setData((prev) => ({ ...prev, settings: { ...prev.settings, template } }))

  const setAccent = (accent: string) =>
    setData((prev) => ({ ...prev, settings: { ...prev.settings, accent } }))

  const print = () => {
    const originalTitle = document.title
    const name = data.personal.fullName.trim() || 'CV'
    document.title = `${name}-CV`
    window.print()
    window.setTimeout(() => {
      document.title = originalTitle
    }, 1000)
  }

  return (
    <section className="preview-panel">
      <div className="preview-toolbar no-print">
        <div className="toolbar-group">
          <span className="toolbar-label">{t('template')}</span>
          <div className="template-switch">
            {templates.map((template) => (
              <button
                type="button"
                key={template.id}
                className={`template-option${data.settings.template === template.id ? ' is-active' : ''}`}
                aria-pressed={data.settings.template === template.id}
                onClick={() => setTemplate(template.id)}
              >
                <span className={`template-option__thumb template-option__thumb--${template.id}`} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>{t(template.label)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-group toolbar-group--color">
          <span className="toolbar-label">{t('accentColor')}</span>
          <div className="color-switch">
            {swatches.map((color) => (
              <button
                type="button"
                key={color}
                className={`color-dot${data.settings.accent.toLowerCase() === color ? ' is-active' : ''}`}
                style={{ backgroundColor: color }}
                title={color}
                aria-label={color}
                onClick={() => setAccent(color)}
              />
            ))}
            <label className="color-custom" title={t('accentColor')}>
              <input type="color" value={data.settings.accent} onChange={(event) => setAccent(event.target.value)} />
            </label>
          </div>
        </div>

        <div className="toolbar-actions">
          <button type="button" className="button button--ghost" onClick={print}>
            {t('print')}
          </button>
          <button type="button" className="button button--primary" onClick={print}>
            {t('downloadPdf')}
          </button>
        </div>
      </div>

      <div className="preview-scroll">
        <CvDocument data={data} lang={lang} t={t} />
      </div>
    </section>
  )
}
