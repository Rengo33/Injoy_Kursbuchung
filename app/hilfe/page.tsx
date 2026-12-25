import { SimpleShell } from '@/components/SimpleShell'
import { BackToCoursesLink } from '@/components/BackToCoursesLink'

export default function Hilfe() {
  return (
    <SimpleShell title={<>Hilfe &amp; <em>FAQ</em></>}>
      <div className="info-card">
        <h3>Wie buche ich einen Kurs?</h3>
        <p>
          Wähle im Kursplan einen Tag, klicke auf „Buchen“ neben dem gewünschten Kurs und fülle das Formular aus.
          Du bekommst anschließend eine Bestätigungs-E-Mail. Sofort buchen geht erst ab 24 Stunden vor Kursbeginn.
          Für spätere Kurse nutzt du Auto-Book.
        </p>
      </div>

      <div className="info-card">
        <h3>Was ist Auto-Book?</h3>
        <p>
          Auto-Book reserviert deinen Platz automatisch, sobald der Kurs freigegeben wird, genau 24 Stunden
          vor Kursbeginn. Ideal für stark nachgefragte Kurse.
        </p>
      </div>

      <div className="info-card">
        <h3>Kann ich eine Buchung stornieren?</h3>
        <p>
          Buchungen kannst du bis <b>2 Stunden vor Kursbeginn</b> kostenlos stornieren, direkt im INJOY Kundenbereich
          oder per Mail an die Rezeption.
        </p>
      </div>

      <div className="info-card">
        <h3>Komme ich auf die Warteliste?</h3>
        <p>
          Wenn ein freigegebener Kurs voll ist, siehst du den „Warteliste“-Button. Ist er beim Auslösen von
          Auto-Book schon voll, kommst du ebenfalls auf die Warteliste. Sobald ein Platz frei wird,
          rücken Wartende der Reihe nach nach. Du bekommst eine E-Mail-Benachrichtigung.
        </p>
      </div>

      <div className="info-card">
        <h3>Ich habe eine andere Frage</h3>
        <p>
          Schreib uns an <a href="mailto:info@injoy-wolfsburg.de">info@injoy-wolfsburg.de</a>.
        </p>
      </div>

      <BackToCoursesLink />
    </SimpleShell>
  )
}
