"use client";
import { useActionState } from "react";
import { startCheckout } from "@/app/actions";
import SubmitButton from "./SubmitButton";

export default function CheckoutForm({ listingId, total, demo }: { listingId: string; total: string; demo: boolean }) {
  const [state, action] = useActionState(startCheckout, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="listingId" value={listingId} />
      <div><label className="label">Vor- und Nachname</label><input name="shipName" required className="input" autoComplete="name" /></div>
      <div><label className="label">Straße und Hausnummer</label><input name="shipStreet" required className="input" autoComplete="street-address" /></div>
      <div className="grid grid-cols-[120px_1fr] gap-3">
        <div><label className="label">PLZ</label><input name="shipZip" required className="input" inputMode="numeric" maxLength={5} autoComplete="postal-code" /></div>
        <div><label className="label">Ort</label><input name="shipCity" required className="input" autoComplete="address-level2" /></div>
      </div>
      {state?.error && <p className="rounded-md bg-brand-50 p-3 text-sm text-brand-700">{state.error}</p>}
      <SubmitButton className="btn-primary w-full py-3" pendingText="Weiterleitung zur Zahlung…">
        {demo ? `Zahlung simulieren (${total})` : `Zahlungspflichtig bestellen (${total})`}
      </SubmitButton>
      <p className="text-center text-xs text-neutral-500">
        {demo
          ? "Demo-Modus: Es wird kein echtes Geld bewegt."
          : "Sichere Zahlung über Stripe – Karte, PayPal, Klarna, SEPA, Apple Pay & Google Pay."}
      </p>
    </form>
  );
}
