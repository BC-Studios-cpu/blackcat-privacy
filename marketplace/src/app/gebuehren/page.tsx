import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { calcOrder, PAYMENT_METHODS, PAYMENT_METHOD_KEYS } from "@/lib/fees";
import { formatPrice } from "@/lib/format";
import { SITE_NAME } from "@/lib/config";

export const metadata = { title: "Gebühren" };

export default function FeesPage() {
  const example = 2000;
  return (
    <LegalPage title="1 % – für immer.">
      <p className="text-base">
        {SITE_NAME} verdient an jedem Verkauf genau <strong>1 % des Artikelpreises</strong>. Kein Abo, keine versteckten Kosten, keine
        Gebühr fürs Einstellen. Und das wird sich nie ändern.
      </p>
      <h2>Was ist mit Zahlungskosten?</h2>
      <p>
        PayPal, Klarna und Kartenanbieter verlangen für jede Zahlung eine Gebühr. Die geben wir 1:1 weiter, ohne Aufschlag. Käufer und
        Verkäufer teilen sich Plattformgebühr und Zahlungskosten fair: <strong>jeder zahlt die Hälfte</strong>.
      </p>
      <h2>Beispiel: Artikel für {formatPrice(example)}</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="text-left text-xs text-neutral-500">
            <tr className="border-b border-neutral-200">
              <th className="py-2">Zahlungsart</th>
              <th className="py-2 text-right">Käufer zahlt</th>
              <th className="py-2 text-right">Verkäufer erhält</th>
              <th className="py-2 text-right">{SITE_NAME} erhält</th>
            </tr>
          </thead>
          <tbody>
            {PAYMENT_METHOD_KEYS.map((m) => {
              const o = calcOrder(example, m);
              return (
                <tr key={m} className="border-b border-neutral-100">
                  <td className="py-2">{PAYMENT_METHODS[m].short}</td>
                  <td className="py-2 text-right">{formatPrice(o.total)}</td>
                  <td className="py-2 text-right">{formatPrice(o.sellerPayout)}</td>
                  <td className="py-2 text-right font-medium text-brand-600">{formatPrice(o.platformFee)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-neutral-500">
        Inkl. {formatPrice(calcOrder(example).shippingFee)} Versand, der an den Verkäufer geht. Zahlungskosten sind Schätzwerte; abgerechnet wird
        mit der tatsächlichen Gebühr des Zahlungsanbieters.
      </p>
      <p><Link href="/sell" className="btn-primary">Jetzt verkaufen</Link></p>
    </LegalPage>
  );
}
