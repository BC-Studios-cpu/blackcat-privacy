import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { updateProfile, updateTaxData } from "@/app/actions";
import ActionForm from "@/components/ActionForm";

export const metadata = { title: "Einstellungen" };

export default async function SettingsPage() {
  const user = await requireUser("/settings");
  return (
    <div className="container-page max-w-xl space-y-8 py-8">
      <h1 className="text-2xl font-semibold">Einstellungen</h1>

      <section className="card p-6">
        <h2 className="mb-4 font-semibold">Profil</h2>
        <ActionForm action={updateProfile} submitLabel="Speichern">
          <div><label className="label">Benutzername</label><input name="name" defaultValue={user.name} required className="input" /></div>
          <div><label className="label">Stadt</label><input name="city" defaultValue={user.city ?? ""} className="input" /></div>
          <div><label className="label">Über mich</label><textarea name="bio" defaultValue={user.bio ?? ""} rows={4} className="input" /></div>
          <div className="text-sm text-neutral-500">E-Mail: {user.email}</div>
        </ActionForm>
      </section>

      <section className="card space-y-2 p-6 text-sm">
        <h2 className="font-semibold">Verkaufen</h2>
        <Link href="/settings/payouts" className="block text-brand-600 hover:underline">Auszahlungskonto (IBAN) →</Link>
        <Link href="/settings/business" className="block text-brand-600 hover:underline">
          {user.isBusiness ? "Gewerbliche Angaben bearbeiten →" : "Gewerblich verkaufen (Pro-Konto) →"}
        </Link>
        <Link href="/dashboard" className="block text-brand-600 hover:underline">Verkäufer-Dashboard & Urlaubsmodus →</Link>
      </section>

      <section id="steuer" className="card p-6">
        <h2 className="mb-1 font-semibold">Steuerdaten (DAC7)</h2>
        <p className="mb-4 text-sm text-neutral-600">
          Wir sind gesetzlich verpflichtet, diese Daten zu erfassen, sobald du in einem Jahr mindestens 30 Verkäufe oder 2.000 € Umsatz
          erreichst, und sie dem Bundeszentralamt für Steuern zu melden. Sie sind für niemanden sonst sichtbar.
        </p>
        <ActionForm action={updateTaxData} submitLabel="Steuerdaten speichern">
          <div>
            <label className="label">Steuer-Identifikationsnummer</label>
            <input name="taxId" defaultValue={user.taxId ?? ""} inputMode="numeric" maxLength={14} placeholder="11 Ziffern" className="input" />
          </div>
          <div>
            <label className="label">Geburtsdatum</label>
            <input name="birthDate" type="date" defaultValue={user.birthDate?.toISOString().slice(0, 10) ?? ""} className="input" />
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
