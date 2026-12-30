import type { TranslationKey } from '../i18n'
import type { Lang } from '../i18n'

interface HeaderProps {
  lang: Lang
  t: (key: TranslationKey) => string
  onLangChange: (lang: Lang) => void
  onReset: () => void
  onExample: () => void
  onImport: () => void
  onChat: () => void
}

export function Header({ lang, t, onLangChange, onReset, onExample, onImport, onChat }: HeaderProps) {
  return (
    <header className="app-header no-print">
      <div className="brand">
        <div className="brand__mark" aria-hidden="true">
          CV
        </div>
        <div>
          <h1>{t('appTitle')}</h1>
          <p>{t('appSubtitle')}</p>
        </div>
      </div>
      <div className="header-actions">
        <span className="saved-badge">
          <span className="saved-badge__dot" aria-hidden="true" />
          {t('saved')}
        </span>
        <button type="button" className="button button--primary" onClick={onImport}>
          {t('openImport')}
        </button>
        <button type="button" className="button button--ghost" onClick={onChat}>
          {t('openChat')}
        </button>
        <button type="button" className="button button--ghost header-actions__secondary" onClick={onExample}>
          {t('example')}
        </button>
        <button type="button" className="button button--ghost header-actions__secondary" onClick={onReset}>
          {t('reset')}
        </button>
        <div className="lang-switch" role="group" aria-label={t('language')}>
          <button
            type="button"
            className={lang === 'fr' ? 'is-active' : ''}
            aria-pressed={lang === 'fr'}
            onClick={() => onLangChange('fr')}
          >
            FR
          </button>
          <button
            type="button"
            className={lang === 'en' ? 'is-active' : ''}
            aria-pressed={lang === 'en'}
            onClick={() => onLangChange('en')}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  )
}
