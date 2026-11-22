import { requireUser } from "@/lib/auth";
import { updateBusiness } from "@/app/actions";
import ActionForm from "@/components/ActionForm";
import ProBadge from "@/components/ProBadge";

export const metadata = { title: "Pro-Konto für Reseller" };

const WIDERRUF_VORLAGE = `Widerrufsbelehrung

Widerrufsrecht
Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der Beförderer ist, die Waren in Besitz genommen haben bzw. hat.

Um Ihr Widerrufsrecht auszuüben, müssen Sie uns ([Name, Anschrift, E-Mail]) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. [… bitte vollständige Muster-Widerrufsbelehrung nach Anlage 1 zu Art. 246a § 1 EGBGB einfügen …]`;

export default async function BusinessPage() {
  const user = await requireUser("/settings/business");
  return (
    <div className="container-page max-w-2xl space-y-6 py-8">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">Pro-Konto für Reseller</h1>
        <ProBadge large />
      </div>

      <div className="card space-y-2 p-6 text-sm text-neutral-700">
        <p className="font-medium text-neutral-900">Was du als Pro-Reseller bekommst:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Pro-Abzeichen auf allen Artikeln und eigener Filter „Nur Pro-Reseller“</li>
          <li>Immer nur 1 % Plattformgebühr, ohne Abo, ohne Verkaufslimit</li>
          <li>Lagerbestand: einen Artikel einstellen und mehrfach verkaufen</li>
          <li>Massen-Upload per CSV, Duplizieren, Preise für viele Artikel gleichzeitig ändern</li>
          <li>Dashboard mit Aufrufen, Conversion, Bestsellern und CSV-Export für die Buchhaltung</li>
          <li>Schnellere Auszahlung für vertrauenswürdige Reseller</li>
        </ul>
        <p className="pt-2 text-xs text-neutral-500">
          Wer regelmäßig mit Gewinnabsicht verkauft, handelt gewerblich und muss das kennzeichnen. Käufer haben dann ein 14-tägiges
          Widerrufsrecht. Deine Angaben erscheinen als Impressum auf deinem Profil.
        </p>
      </div>

      <section className="card p-6">
        <ActionForm action={updateBusiness} submitLabel="Speichern">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="isBusiness" defaultChecked={user.isBusiness || !user.companyName} className="accent-brand-600" />
            Ich verkaufe gewerblich
          </label>
          <div><label className="label">Firmen- / Geschäftsname</label><input name="companyName" defaultValue={user.companyName ?? ""} className="input" placeholder="z. B. Max Mustermann Vintage e.K." /></div>
          <div>
            <label className="label">Geschäftsadresse (für das Impressum)</label>
            <textarea name="legalAddress" defaultValue={user.legalAddress ?? ""} rows={3} className="input" placeholder={"Musterstraße 1\n12345 Musterstadt\nE-Mail: kontakt@beispiel.de"} />
          </div>
          <div><label className="label">USt-IdNr. (optional)</label><input name="vatId" defaultValue={user.vatId ?? ""} className="input" placeholder="DE123456789" /></div>
          <div>
            <label className="label">Widerrufsbelehrung</label>
            <textarea name="withdrawalPolicy" defaultValue={user.withdrawalPolicy ?? WIDERRUF_VORLAGE} rows={10} className="input font-mono text-xs" />
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
