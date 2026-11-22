"use client";
import { useActionState, useState } from "react";
import { startCheckout } from "@/app/actions";
import SubmitButton from "./SubmitButton";

export type MethodQuote = {
  key: string;
  label: string;
  buyerFee: string;
  total: string;
};

export default function CheckoutForm({ listingId, quotes, demo }: { listingId: string; quotes: MethodQuote[]; demo: boolean }) {
  const [state, action] = useActionState(startCheckout, undefined);
  const [method, setMethod] = useState(quotes[0].key);
  const current = quotes.find((q) => q.key === method)!;

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="listingId" value={listingId} />
      <section className="space-y-4">
        <h2 className="font-semibold">Lieferadresse</h2>
        <div><label className="label">Vor- und Nachname</label><input name="shipName" required className="input" autoComplete="name" /></div>
        <div><label className="label">Straße und Hausnummer</label><input name="shipStreet" required className="input" autoComplete="street-address" /></div>
        <div className="grid grid-cols-[120px_1fr] gap-3">
          <div><label className="label">PLZ</label><input name="shipZip" required className="input" inputMode="numeric" maxLength={5} autoComplete="postal-code" /></div>
          <div><label className="label">Ort</label><input name="shipCity" required className="input" autoComplete="address-level2" /></div>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Zahlungsart</h2>
        {quotes.map((q) => (
          <label
            key={q.key}
            className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm ${method === q.key ? "border-brand-600 bg-brand-50" : "border-neutral-200"}`}
          >
            <input type="radio" name="paymentMethod" value={q.key} checked={method === q.key} onChange={() => setMethod(q.key)} className="accent-brand-600" />
            <span className="flex-1 font-medium">{q.label}</span>
            <span className="text-neutral-500">Gebühr {q.buyerFee}</span>
          </label>
        ))}
      </section>

      {state?.error && <p className="whitespace-pre-line rounded-md bg-brand-50 p-3 text-sm text-brand-700">{state.error}</p>}
      <SubmitButton className="btn-primary w-full py-3" pendingText="Weiterleitung zur Zahlung…">
        {demo ? `Zahlung simulieren (${current.total})` : `Zahlungspflichtig bestellen (${current.total})`}
      </SubmitButton>
      <p className="text-center text-xs text-neutral-500">
        {demo ? "Demo-Modus: Es wird kein echtes Geld bewegt." : "Sichere Zahlung über Stripe. Dein Geld wird erst nach Erhalt an den Verkäufer ausgezahlt."}
      </p>
    </form>
  );
}
