import LegalPage from "@/components/LegalPage";
import { AUTO_COMPLETE_DAYS } from "@/lib/config";
export const metadata = { title: "Käuferschutz" };
export default function Page() {
  return (
    <LegalPage title="Käuferschutz">
      <p>Jeder Kauf über den Kaufen-Button ist durch unseren Käuferschutz abgesichert. Die Gebühr beträgt 0,70 € + 5 % des Artikelpreises.</p>
      <h2>So funktioniert er</h2>
      <p>Dein Geld wird beim Zahlungsdienstleister zurückgehalten, bis du den Erhalt bestätigst. Kommt der Artikel nicht an oder entspricht er nicht der Beschreibung, melde das innerhalb von {AUTO_COMPLETE_DAYS} Tagen nach Versand über die Bestellseite – du bekommst dann dein Geld zurück.</p>
      <h2>Wichtig</h2>
      <p>Bezahle nie außerhalb der Plattform (z. B. per Überweisung oder PayPal „Freunde“). Dann greift der Käuferschutz nicht.</p>
    </LegalPage>
  );
}
