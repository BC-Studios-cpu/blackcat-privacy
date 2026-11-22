import LegalPage, { Todo } from "@/components/LegalPage";
import { SITE_NAME, AUTO_COMPLETE_DAYS } from "@/lib/config";
export const metadata = { title: "AGB" };
export default function Page() {
  return (
    <LegalPage title="Allgemeine Geschäftsbedingungen">
      <Todo>Entwurf/Gliederung – AGB eines Marktplatzes unbedingt von einer Anwältin / einem Anwalt erstellen oder prüfen lassen.</Todo>
      <h2>1. Geltungsbereich</h2>
      <p>{SITE_NAME} ist eine Online-Plattform, auf der private und gewerbliche Nutzer Bekleidung, Schuhe, Schmuck und Accessoires kaufen und verkaufen. {SITE_NAME} wird nicht selbst Vertragspartner der Kaufverträge zwischen Nutzern.</p>
      <h2>2. Registrierung</h2>
      <p>Die Nutzung setzt eine Registrierung und Volljährigkeit voraus.</p>
      <h2>3. Private und gewerbliche Verkäufer</h2>
      <p>Verkäufer handeln als Privatpersonen, sofern nicht anders angegeben. Gewerbliche Verkäufer müssen sich als solche kennzeichnen.</p>
      <h2>4. Zahlungsabwicklung</h2>
      <p>Zahlungen werden über den Zahlungsdienstleister Stripe Payments Europe Ltd. abgewickelt. Der Kaufpreis wird an den Verkäufer ausgezahlt, sobald der Käufer den Erhalt bestätigt oder {AUTO_COMPLETE_DAYS} Tage nach Versand kein Problem gemeldet wurde.</p>
      <h2>5. Käuferschutz und Gebühren</h2>
      <p>Das Einstellen von Artikeln ist kostenlos. Pro Verkauf erhebt {SITE_NAME} eine Plattformgebühr von 1 % des Artikelpreises. Hinzu kommen die tatsächlichen Kosten des gewählten Zahlungsanbieters. Plattformgebühr und Zahlungskosten tragen Käufer und Verkäufer je zur Hälfte.</p>
      <h2>6. Verbotene Artikel</h2>
      <p>[Liste verbotener Artikel: z. B. Fälschungen, Waffen, Arzneimittel …]</p>
      <h2>7. Meldung rechtswidriger Inhalte</h2>
      <p>[Melde- und Abhilfeverfahren nach Art. 16 DSA]</p>
      <h2>8. Haftung, Kündigung, Schlussbestimmungen</h2>
      <p>[…]</p>
    </LegalPage>
  );
}
