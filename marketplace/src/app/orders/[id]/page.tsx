import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";
import { autoCompleteDays } from "@/lib/orders";
import { finalSellerPayout, PAYMENT_METHODS, type PaymentMethod } from "@/lib/fees";
import { confirmReceived, leaveReview, markShipped, reportProblem } from "@/app/actions";

const STEPS = ["PAID", "SHIPPED", "COMPLETED"] as const;
const STEP_LABEL = { PAID: "Bezahlt", SHIPPED: "Versendet", COMPLETED: "Erhalten" };

export default async function OrderPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ paid?: string }>;
}) {
  const { id } = await params;
  const { paid } = await searchParams;
  const user = await requireUser(`/orders/${id}`);
  const order = await db.order.findUnique({
    where: { id },
    include: { listing: { include: { images: { orderBy: { position: "asc" }, take: 1 } } }, buyer: true, seller: true, review: true },
  });
  if (!order || (order.buyerId !== user.id && order.sellerId !== user.id)) notFound();
  const isBuyer = order.buyerId === user.id;
  const days = await autoCompleteDays(order.sellerId);
  const payout = order.status === "COMPLETED" ? order.sellerPayout : finalSellerPayout(order);
  const stepIdx = STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="container-page max-w-3xl space-y-6 py-8">
      {paid && order.status === "PENDING_PAYMENT" && (
        <div className="rounded-md bg-amber-50 p-4 text-sm text-amber-900">Zahlung wird verarbeitet … Lade die Seite gleich neu.</div>
      )}
      {paid && order.status === "PAID" && (
        <div className="rounded-md bg-green-50 p-4 text-sm text-green-900">Danke für deinen Kauf! Der Verkäufer wurde benachrichtigt.</div>
      )}

      <div className="card flex items-center gap-4 p-4">
        {order.listing.images[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={order.listing.images[0].url} alt="" className="h-24 w-20 rounded object-cover" />
        )}
        <div className="flex-1">
          <Link href={`/items/${order.listingId}`} className="font-semibold hover:underline">{order.listing.title}</Link>
          <div className="text-sm text-neutral-500">
            {isBuyer ? `Verkäufer: ${order.seller.name}` : `Käufer: ${order.buyer.name}`}
          </div>
          <div className="mt-1 text-sm font-medium text-brand-600">{ORDER_STATUS_LABEL[order.status]}</div>
        </div>
      </div>

      {stepIdx >= 0 && (
        <ol className="flex items-center gap-2 text-xs">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-2">
              <span className={`flex h-6 w-6 items-center justify-center rounded-full ${i <= stepIdx ? "bg-brand-600 text-white" : "bg-neutral-200"}`}>{i + 1}</span>
              <span className={i <= stepIdx ? "font-medium" : "text-neutral-500"}>{STEP_LABEL[s]}</span>
              {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 ${i < stepIdx ? "bg-brand-600" : "bg-neutral-200"}`} />}
            </li>
          ))}
        </ol>
      )}

      {/* Aktionen Verkäufer */}
      {!isBuyer && order.status === "PAID" && (
        <div className="card space-y-3 p-5">
          <h2 className="font-semibold">Artikel versenden</h2>
          <p className="text-sm text-neutral-600">Schicke den Artikel an:</p>
          <address className="rounded bg-neutral-50 p-3 text-sm not-italic">
            {order.shipName}<br />{order.shipStreet}<br />{order.shipZip} {order.shipCity}
          </address>
          <form action={markShipped} className="flex gap-2">
            <input type="hidden" name="orderId" value={order.id} />
            <input name="trackingNumber" placeholder="Sendungsnummer (optional)" className="input" />
            <button className="btn-primary whitespace-nowrap">Als versendet markieren</button>
          </form>
        </div>
      )}
      {!isBuyer && order.status === "SHIPPED" && (
        <div className="card p-5 text-sm text-neutral-600">
          Sobald der Käufer den Erhalt bestätigt (spätestens {days} Tage nach Versand automatisch),
          werden dir <strong>{formatPrice(payout)}</strong> ausgezahlt.
        </div>
      )}
      {!isBuyer && order.status === "COMPLETED" && (
        <div className="card p-5 text-sm text-green-800">
          {formatPrice(order.sellerPayout)} wurden an dein Auszahlungskonto überwiesen.
        </div>
      )}

      {/* Aktionen Käufer */}
      {isBuyer && order.status === "PAID" && (
        <div className="card p-5 text-sm text-neutral-600">Der Verkäufer hat den Artikel noch nicht versendet.</div>
      )}
      {isBuyer && order.status === "SHIPPED" && (
        <div className="card space-y-4 p-5">
          <h2 className="font-semibold">Ist alles angekommen?</h2>
          {order.trackingNumber && <p className="text-sm">Sendungsnummer: <strong>{order.trackingNumber}</strong></p>}
          <p className="text-sm text-neutral-600">
            Bestätige den Erhalt nur, wenn der Artikel wie beschrieben ist. Danach wird das Geld an den Verkäufer ausgezahlt.
          </p>
          <form action={confirmReceived}>
            <input type="hidden" name="orderId" value={order.id} />
            <button className="btn-primary w-full">Alles in Ordnung – Erhalt bestätigen</button>
          </form>
        </div>
      )}
      {isBuyer && ["PAID", "SHIPPED"].includes(order.status) && (
        <details className="card p-5">
          <summary className="cursor-pointer text-sm font-medium text-brand-600">Es gibt ein Problem</summary>
          <form action={reportProblem} className="mt-3 space-y-2">
            <input type="hidden" name="orderId" value={order.id} />
            <textarea name="reason" required rows={3} className="input" placeholder="Beschreibe das Problem (z. B. nicht angekommen, beschädigt, nicht wie beschrieben)" />
            <button className="btn-outline">Problem melden</button>
          </form>
        </details>
      )}
      {order.status === "DISPUTED" && (
        <div className="card p-5 text-sm">
          <strong>Problem gemeldet:</strong> {order.disputeReason}
          <p className="mt-2 text-neutral-600">Die Auszahlung ist pausiert. Unser Team meldet sich bei euch.</p>
        </div>
      )}
      {isBuyer && order.status === "COMPLETED" && (
        <div className="card space-y-3 p-5">
          <h2 className="font-semibold">{order.review ? "Deine Bewertung" : `${order.seller.name} bewerten`}</h2>
          <form action={leaveReview} className="space-y-2">
            <input type="hidden" name="orderId" value={order.id} />
            <select name="rating" defaultValue={order.review?.rating ?? 5} className="input w-auto">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}{"☆".repeat(5 - n)}</option>)}
            </select>
            <textarea name="text" defaultValue={order.review?.text ?? ""} rows={2} className="input" placeholder="Wie lief der Kauf?" />
            <button className="btn-primary">{order.review ? "Aktualisieren" : "Bewertung abgeben"}</button>
          </form>
        </div>
      )}

      <div className="card p-5 text-sm">
        <h2 className="mb-3 font-semibold">Abrechnung</h2>
        <dl className="space-y-1">
          <div className="flex justify-between"><dt>Artikel</dt><dd>{formatPrice(order.itemPrice)}</dd></div>
          <div className="flex justify-between"><dt>Versand</dt><dd>{formatPrice(order.shippingFee)}</dd></div>
          {isBuyer ? (
            <div className="flex justify-between">
              <dt>Gebühr (dein 50 %-Anteil, {PAYMENT_METHODS[order.paymentMethod as PaymentMethod]?.short})</dt>
              <dd>{formatPrice(order.buyerFee)}</dd>
            </div>
          ) : (
            <div className="flex justify-between"><dt>Gebühr (dein 50 %-Anteil)</dt><dd>−{formatPrice(order.itemPrice + order.shippingFee - payout)}</dd></div>
          )}
          <div className="flex justify-between border-t border-neutral-200 pt-2 font-semibold">
            <dt>{isBuyer ? "Bezahlt" : "Deine Auszahlung"}</dt>
            <dd>{formatPrice(isBuyer ? order.total : payout)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-neutral-500">
          Die Gebühr besteht aus 1 % Plattformgebühr ({formatPrice(order.platformFee)}) und den Kosten des Zahlungsanbieters
          ({formatPrice(order.paymentCostActual ?? order.paymentCostEstimate)}). Käufer und Verkäufer zahlen je die Hälfte.
        </p>
      </div>
    </div>
  );
}
