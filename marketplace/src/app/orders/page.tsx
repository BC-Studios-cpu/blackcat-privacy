import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";

export const metadata = { title: "Bestellungen" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "kaeufe" } = await searchParams;
  const user = await requireUser("/orders");
  const isSales = tab === "verkaeufe";
  const orders = await db.order.findMany({
    where: isSales ? { sellerId: user.id, status: { not: "PENDING_PAYMENT" } } : { buyerId: user.id, status: { not: "PENDING_PAYMENT" } },
    include: { listing: { include: { images: { orderBy: { position: "asc" }, take: 1 } } }, buyer: true, seller: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="mb-4 text-2xl font-semibold">Bestellungen</h1>
      <div className="mb-6 flex gap-2 border-b border-neutral-200">
        {[["kaeufe", "Gekauft"], ["verkaeufe", "Verkauft"]].map(([k, l]) => (
          <Link key={k} href={`/orders?tab=${k}`} className={`-mb-px border-b-2 px-4 py-2 text-sm ${tab === k ? "border-brand-600 font-medium text-brand-600" : "border-transparent text-neutral-600"}`}>{l}</Link>
        ))}
      </div>
      {orders.length === 0 ? (
        <p className="py-12 text-center text-neutral-500">Noch keine {isSales ? "Verkäufe" : "Käufe"}.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="card flex items-center gap-4 p-3 hover:bg-neutral-50">
                {o.listing.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.listing.images[0].url} alt="" className="h-16 w-14 rounded object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{o.listing.title}</div>
                  <div className="text-xs text-neutral-500">{isSales ? `an ${o.buyer.name}` : `von ${o.seller.name}`} · {o.createdAt.toLocaleDateString("de-DE")}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{formatPrice(isSales ? o.itemPrice + o.shippingFee : o.total)}</div>
                  <div className="text-xs text-brand-600">{ORDER_STATUS_LABEL[o.status]}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
