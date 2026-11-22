import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { openStripeDashboard, startStripeOnboarding } from "@/app/actions";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Auszahlungen" };

export default async function PayoutsPage() {
  let user = await requireUser("/settings/payouts");

  // Status nach Rückkehr vom Stripe-Onboarding aktualisieren
  if (stripeEnabled && user.stripeAccountId) {
    const acc = await stripe().accounts.retrieve(user.stripeAccountId);
    const enabled = Boolean(acc.details_submitted && (acc.charges_enabled || acc.payouts_enabled));
    if (enabled !== user.payoutsEnabled) {
      await db.user.update({ where: { id: user.id }, data: { payoutsEnabled: enabled } });
      user = { ...user, payoutsEnabled: enabled };
    }
  }

  const earnings = await db.order.aggregate({
    where: { sellerId: user.id, status: "COMPLETED" },
    _sum: { itemPrice: true, shippingFee: true },
  });
  const pending = await db.order.aggregate({
    where: { sellerId: user.id, status: { in: ["PAID", "SHIPPED", "DISPUTED"] } },
    _sum: { itemPrice: true, shippingFee: true },
  });
  const sum = (a: typeof earnings) => (a._sum.itemPrice ?? 0) + (a._sum.shippingFee ?? 0);

  return (
    <div className="container-page max-w-xl space-y-6 py-8">
      <h1 className="text-2xl font-semibold">Auszahlungen</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4"><div className="text-xs text-neutral-500">Ausstehend</div><div className="text-xl font-semibold">{formatPrice(sum(pending))}</div></div>
        <div className="card p-4"><div className="text-xs text-neutral-500">Ausgezahlt</div><div className="text-xl font-semibold">{formatPrice(sum(earnings))}</div></div>
      </div>

      <div className="card space-y-4 p-6">
        {!stripeEnabled ? (
          <p className="text-sm text-neutral-600">
            Demo-Modus: Auszahlungen werden simuliert. Mit Stripe-Schlüssel richtest du hier dein Auszahlungskonto (IBAN) ein.
          </p>
        ) : user.payoutsEnabled ? (
          <>
            <p className="text-sm text-green-800">✓ Dein Auszahlungskonto ist eingerichtet. Verkaufserlöse werden automatisch auf dein Bankkonto überwiesen.</p>
            <form action={openStripeDashboard}><button className="btn-outline">Bankverbindung &amp; Auszahlungen verwalten</button></form>
          </>
        ) : (
          <>
            <p className="text-sm text-neutral-600">
              Damit du Geld für deine Verkäufe erhältst, richte einmalig dein Auszahlungskonto ein. Dazu fragt unser
              Zahlungsdienstleister Stripe nach Name, Geburtsdatum, Adresse und IBAN (gesetzlich vorgeschriebene Identitätsprüfung).
            </p>
            <form action={startStripeOnboarding}>
              <button className="btn-primary">{user.stripeAccountId ? "Einrichtung fortsetzen" : "Auszahlungskonto einrichten"}</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
