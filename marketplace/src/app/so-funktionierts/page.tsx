import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = { title: "So funktioniert's" };
export default function Page() {
  return (
    <LegalPage title="So funktioniert's">
      <h2>Verkaufen</h2>
      <p>1. Fotos hochladen, Artikel beschreiben, Preis festlegen. Einstellen ist kostenlos.<br />2. Wenn jemand kauft, bekommst du die Lieferadresse und verschickst den Artikel.<br />3. Sobald der Käufer den Erhalt bestätigt, wird dir der Betrag inkl. Versand ausgezahlt – abzüglich deines 50 %-Anteils an 1 % Gebühr + Zahlungskosten.</p>
      <h2>Für Reseller</h2>
      <p>Lagerbestand, Massen-Upload per CSV, Preise in Serie ändern, Dashboard mit Statistiken, CSV-Export für die Buchhaltung und schnellere Auszahlung. <Link href="/settings/business" className="text-brand-600 underline">Pro-Konto einrichten</Link></p>
      <h2>Kaufen</h2>
      <p>1. Artikel finden, Fragen per Nachricht klären.<br />2. Sicher bezahlen mit PayPal, Klarna, Apple Pay, Google Pay oder Karte.<br />3. Artikel erhalten, prüfen und bestätigen – dein Geld ist bis dahin geschützt.</p>
      <p><Link href="/sell" className="btn-primary">Jetzt verkaufen</Link></p>
    </LegalPage>
  );
}
