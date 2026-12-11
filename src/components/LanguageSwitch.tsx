// EN / DE toggle buttons.
import { useTranslation } from 'react-i18next'

const LANGUAGES = ['en', 'de']

export default function LanguageSwitch() {
  const { i18n } = useTranslation()

  return (
    <div className="flex border-ink-2 rounded-lg overflow-hidden text-sm font-semibold">
      {LANGUAGES.map((language) => (
        <button
          key={language}
          onClick={() => i18n.changeLanguage(language)}
          className={`px-3 py-1 ${i18n.language === language ? 'bg-ink text-white' : 'bg-white'}`}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
