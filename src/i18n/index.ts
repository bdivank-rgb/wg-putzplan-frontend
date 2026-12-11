// Sets up translations. English is the default; the chosen language is saved in localStorage.
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import de from './de.json'

const LANGUAGE_KEY = 'language'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    de: { translation: de },
  },
  lng: localStorage.getItem(LANGUAGE_KEY) ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes values
})

// Remember the language whenever it changes
i18n.on('languageChanged', (language) => {
  localStorage.setItem(LANGUAGE_KEY, language)
  document.documentElement.lang = language
})

export default i18n
