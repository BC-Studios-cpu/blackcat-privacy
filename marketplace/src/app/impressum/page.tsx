import LegalPage, { Todo } from "@/components/LegalPage";
export const metadata = { title: "Impressum" };
export default function Page() {
  return (
    <LegalPage title="Impressum">
      <Todo>Platzhalter – vor dem Livegang mit deinen echten Angaben füllen (Pflicht nach § 5 DDG).</Todo>
      <p>Angaben gemäß § 5 DDG:<br />[Firmenname / Vor- und Nachname]<br />[Straße Hausnummer]<br />[PLZ Ort]</p>
      <p>Kontakt:<br />E-Mail: [E-Mail-Adresse]<br />Telefon: [Telefonnummer]</p>
      <p>Handelsregister: [Registergericht, HRB-Nummer] · USt-IdNr.: [falls vorhanden]</p>
      <p>Kontaktstelle nach Art. 11/12 Digital Services Act (DSA): [E-Mail-Adresse], Sprachen: Deutsch, Englisch.</p>
    </LegalPage>
  );
}
