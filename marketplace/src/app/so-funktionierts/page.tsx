import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = { title: "So funktioniert's" };
export default function Page() {
  return (
    <LegalPage title="So funktioniert's">
      <h2>Verkaufen</h2>
      <p>1. Fotos hochladen, Artikel beschreiben, Preis festlegen. Einstellen ist kostenlos.<br />2. Wenn jemand kauft, bekommst du die Lieferadresse und verschickst den Artikel.<br />3. Sobald der Käufer den Erhalt bestätigt, wird dir der Betrag inkl. Versand ausgezahlt.</p>
      <h2>Kaufen</h2>
      <p>1. Artikel finden, Fragen per Nachricht klären.<br />2. Sicher bezahlen mit Karte, PayPal, Klarna, SEPA, Apple Pay oder Google Pay.<br />3. Artikel erhalten, prüfen und bestätigen – dein Geld ist bis dahin geschützt.</p>
      <p><Link href="/sell" className="btn-primary">Jetzt verkaufen</Link></p>
    </LegalPage>
  );
}
