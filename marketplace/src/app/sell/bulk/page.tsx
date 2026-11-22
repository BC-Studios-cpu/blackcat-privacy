import { requireUser } from "@/lib/auth";
import { CATEGORIES, CONDITIONS } from "@/lib/config";
import BulkForm from "@/components/BulkForm";

export const metadata = { title: "Massen-Upload" };

export default async function BulkPage() {
  await requireUser("/sell/bulk");
  return (
    <div className="container-page max-w-3xl space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Massen-Upload für Reseller</h1>
        <p className="mt-1 text-sm text-neutral-600">Bis zu 200 Artikel auf einmal einstellen – mit Stückzahl und eigener Artikelnummer.</p>
      </div>

      <div className="card space-y-3 p-6 text-sm">
        <a href="/api/csv-template" className="btn-outline">⬇ Vorlage herunterladen (CSV)</a>
        <ul className="list-disc space-y-1 pl-5 text-neutral-600">
          <li>Öffnen mit Excel, Numbers oder Google Sheets, als CSV speichern (Trennzeichen ; oder ,).</li>
          <li>Pflichtspalten: <code>titel, beschreibung, preis, kategorie, zustand, bilder</code></li>
          <li>Mehrere Bilder pro Artikel mit <code>|</code> trennen, z. B. <code>schuh1.jpg|schuh2.jpg</code></li>
          <li>Kategorien: {CATEGORIES.map((c) => c.slug).join(", ")}</li>
          <li>Zustand: {CONDITIONS.join(", ")}</li>
        </ul>
      </div>

      <BulkForm />
    </div>
  );
}
