import LegalPage, { Todo } from "@/components/LegalPage";
export const metadata = { title: "Datenschutz" };
export default function Page() {
  return (
    <LegalPage title="Datenschutzerklärung">
      <Todo>Platzhalter – mit einem Generator (z. B. von einer Datenschutzkanzlei) oder anwaltlich erstellen lassen.</Todo>
      <h2>Verantwortlicher</h2><p>[Name, Anschrift, E-Mail]</p>
      <h2>Welche Daten wir verarbeiten</h2>
      <p>Kontodaten (Name, E-Mail, Passwort-Hash), Inhalte (Artikel, Fotos, Nachrichten), Bestelldaten inkl. Lieferadresse.</p>
      <h2>Zahlungsdienstleister</h2>
      <p>Zahlungen und Auszahlungen werden über Stripe Payments Europe Ltd., Dublin, Irland abgewickelt. Stripe verarbeitet Zahlungs- und Identitätsdaten in eigener Verantwortung.</p>
      <h2>Cookies</h2>
      <p>Wir verwenden nur ein technisch notwendiges Session-Cookie für den Login.</p>
      <h2>Deine Rechte</h2>
      <p>Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch, Beschwerde bei einer Aufsichtsbehörde.</p>
    </LegalPage>
  );
}
