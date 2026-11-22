import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { stripeEnabled } from "@/lib/stripe";
import SellForm from "@/components/SellForm";

export const metadata = { title: "Artikel verkaufen" };

export default async function SellPage() {
  const user = await requireUser("/sell");
  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-semibold">Artikel verkaufen</h1>
      {stripeEnabled && !user.payoutsEnabled && (
        <div className="mb-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Damit Käufer bezahlen können, musst du einmalig dein{" "}
          <Link href="/settings/payouts" className="font-medium underline">Auszahlungskonto einrichten</Link>.
        </div>
      )}
      <SellForm />
    </div>
  );
}
