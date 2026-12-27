// Privacy policy (Datenschutzerklärung). Public page, no WG needed.
// The text is kept here (not in the translation files) because it is long legal text.
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import OnboardingLayout from '../components/OnboardingLayout'

type Section = { title: string; text: string[] }

const EMAIL = 'divankbhardwaj5@gmail.com'
const UPDATED = '27.12.2026'

const CONTENT: Record<'en' | 'de', { heading: string; updated: string; back: string; sections: Section[] }> = {
  en: {
    heading: 'Privacy policy',
    updated: `Last updated: ${UPDATED}`,
    back: 'Back',
    sections: [
      {
        title: 'Who is responsible',
        text: [
          `WG Putzplan is a free, non-commercial student project by Divank Bhardwaj. Contact: ${EMAIL}`,
        ],
      },
      {
        title: 'What we store',
        text: [
          'The name of your WG and its invite code.',
          'The names you enter for the flatmates (a first name or nickname is enough).',
          'The chores of your WG, who has which chore in which week, and whether it is done.',
          'If you turn on notifications: a push address from your browser, so we can send you reminders.',
          'We do not ask for an email address, a password, or your real full name. There is no tracking and no advertising.',
        ],
      },
      {
        title: 'Why we store it',
        text: [
          'Only to run the app for your WG: to create the weekly chore rotation, show the plan and send reminders (Art. 6 (1) (b) GDPR).',
          'Notifications are only sent if you allow them in your browser. You can turn them off at any time in your browser settings (Art. 6 (1) (a) GDPR).',
        ],
      },
      {
        title: 'Stored on your device',
        text: [
          'Your browser saves your WG, your flatmate profile and your language, so you stay logged in. This is needed for the app to work. You can delete it by clearing the site data in your browser.',
        ],
      },
      {
        title: 'Hosting and other services',
        text: [
          'The app is hosted by Vercel Inc. (website) and Railway Corp. (server and database). When you open the app, these providers technically process your IP address and store it briefly in server logs.',
          'Notifications are delivered through the push service of your browser (for example Apple, Google or Mozilla).',
          'Fonts are loaded from Google Fonts (Google Ireland Ltd.). Your browser sends your IP address to Google for this.',
          'Some of these providers may process data in the USA.',
        ],
      },
      {
        title: 'How long we keep it',
        text: [
          'As long as your WG uses the app. You can remove flatmates and chores in "My WG". If you want your WG or your data deleted completely, write to us and we delete it.',
        ],
      },
      {
        title: 'Your rights',
        text: [
          'You can ask for information about your data, and have it corrected, deleted or restricted. You can object to the processing and withdraw your consent at any time. Just write to the email address above.',
          'You also have the right to complain to a data protection authority, for example the Bavarian State Office for Data Protection Supervision (BayLDA).',
        ],
      },
    ],
  },
  de: {
    heading: 'Datenschutzerklärung',
    updated: `Stand: ${UPDATED}`,
    back: 'Zurück',
    sections: [
      {
        title: 'Verantwortlich',
        text: [
          `WG Putzplan ist ein kostenloses, nicht-kommerzielles Studentenprojekt von Divank Bhardwaj. Kontakt: ${EMAIL}`,
        ],
      },
      {
        title: 'Welche Daten wir speichern',
        text: [
          'Den Namen deiner WG und ihren Einladungscode.',
          'Die Namen, die ihr für die Mitbewohner eingebt (ein Vorname oder Spitzname reicht).',
          'Die Aufgaben eurer WG, wer in welcher Woche welche Aufgabe hat und ob sie erledigt ist.',
          'Wenn du Benachrichtigungen einschaltest: eine Push-Adresse deines Browsers, damit wir dir Erinnerungen schicken können.',
          'Wir fragen nicht nach E-Mail-Adresse, Passwort oder deinem vollen Namen. Es gibt kein Tracking und keine Werbung.',
        ],
      },
      {
        title: 'Wofür wir sie nutzen',
        text: [
          'Nur, um die App für eure WG bereitzustellen: den wöchentlichen Putzplan erstellen, anzeigen und Erinnerungen senden (Art. 6 Abs. 1 lit. b DSGVO).',
          'Benachrichtigungen bekommst du nur, wenn du sie in deinem Browser erlaubst. Du kannst sie jederzeit in den Browser-Einstellungen ausschalten (Art. 6 Abs. 1 lit. a DSGVO).',
        ],
      },
      {
        title: 'Auf deinem Gerät gespeichert',
        text: [
          'Dein Browser speichert deine WG, dein Profil und deine Sprache, damit du angemeldet bleibst. Das ist für die Funktion der App nötig. Du kannst es löschen, indem du die Websitedaten in deinem Browser löschst.',
        ],
      },
      {
        title: 'Hosting und andere Dienste',
        text: [
          'Die App wird bei Vercel Inc. (Website) und Railway Corp. (Server und Datenbank) gehostet. Beim Aufruf verarbeiten diese Anbieter technisch deine IP-Adresse und speichern sie kurz in Server-Logs.',
          'Benachrichtigungen werden über den Push-Dienst deines Browsers zugestellt (zum Beispiel Apple, Google oder Mozilla).',
          'Schriftarten werden von Google Fonts (Google Ireland Ltd.) geladen. Dabei sendet dein Browser deine IP-Adresse an Google.',
          'Einige dieser Anbieter können Daten auch in den USA verarbeiten.',
        ],
      },
      {
        title: 'Wie lange wir sie speichern',
        text: [
          'So lange eure WG die App nutzt. Mitbewohner und Aufgaben könnt ihr unter „Meine WG“ entfernen. Wenn du deine WG oder deine Daten komplett löschen lassen möchtest, schreib uns und wir löschen sie.',
        ],
      },
      {
        title: 'Deine Rechte',
        text: [
          'Du kannst Auskunft über deine Daten verlangen und sie berichtigen, löschen oder einschränken lassen. Du kannst der Verarbeitung widersprechen und eine Einwilligung jederzeit widerrufen. Schreib dafür einfach an die E-Mail-Adresse oben.',
          'Außerdem hast du das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, zum Beispiel beim Bayerischen Landesamt für Datenschutzaufsicht (BayLDA).',
        ],
      },
    ],
  },
}

export default function PrivacyPage() {
  const { i18n } = useTranslation()
  const c = i18n.language === 'de' ? CONTENT.de : CONTENT.en

  return (
    <OnboardingLayout>
      <Link to="/" className="text-sm font-semibold underline">
        ← {c.back}
      </Link>
      <h1 className="mt-6 text-3xl leading-tight">{c.heading}</h1>
      <p className="mt-2 text-sm text-muted">{c.updated}</p>

      <div className="mt-8 flex flex-col gap-6">
        {c.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-heading text-lg">{section.title}</h2>
            <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed">
              {section.text.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </OnboardingLayout>
  )
}
