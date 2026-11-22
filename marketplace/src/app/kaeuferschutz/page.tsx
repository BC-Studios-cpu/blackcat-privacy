import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { AUTO_COMPLETE_DAYS } from "@/lib/config";
export const metadata = { title: "Käuferschutz" };
export default function Page() {
  return (
    <LegalPage title="Käuferschutz">
      <p>Jeder Kauf über den Kaufen-Button ist durch unseren fairen Käuferschutz abgesichert – ohne extra Käuferschutz-Gebühr. Du zahlst nur deinen 50 %-Anteil an der <Link href="/gebuehren" className="text-brand-600 underline">1 %-Gebühr und den Zahlungskosten</Link>.</p>
      <h2>So funktioniert er</h2>
      <p>Dein Geld wird beim Zahlungsdienstleister zurückgehalten, bis du den Erhalt bestätigst. Kommt der Artikel nicht an oder entspricht er nicht der Beschreibung, melde das innerhalb von {AUTO_COMPLETE_DAYS} Tagen nach Versand über die Bestellseite – du bekommst dann dein Geld zurück.</p>
      <h2>Was ist abgedeckt?</h2>
      <p>Artikel nicht angekommen, beschädigt oder deutlich anders als beschrieben (z. B. Fälschung, falsche Größe, verschwiegene Mängel). Bei gewerblichen Verkäufern (Pro) gilt zusätzlich das gesetzliche 14-tägige Widerrufsrecht.</p>
      <h2>Fair für beide Seiten</h2>
      <p>Bei Problemen prüft unser Team beide Seiten – Fotos, Chatverlauf und Sendungsverfolgung – bevor entschieden wird. Verkäufer werden nicht automatisch benachteiligt.</p>
      <h2>Wichtig</h2>
      <p>Bezahle nie außerhalb der Plattform (z. B. per Überweisung oder PayPal „Freunde“). Dann greift der Käuferschutz nicht.</p>
    </LegalPage>
  );
}
