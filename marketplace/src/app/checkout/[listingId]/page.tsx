import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { calcOrder, PAYMENT_METHODS, PAYMENT_METHOD_KEYS } from "@/lib/fees";
import { formatPrice } from "@/lib/format";
import { stripeEnabled } from "@/lib/stripe";
import CheckoutForm from "@/components/CheckoutForm";
import FeeExplainer from "@/components/FeeExplainer";

export const metadata = { title: "Kasse" };

export default async function CheckoutPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  const user = await requireUser(`/checkout/${listingId}`);
  const listing = await db.listing.findUnique({
    where: { id: listingId },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
  if (!listing || listing.status === "DELETED") notFound();
  if (listing.sellerId === user.id || listing.status !== "ACTIVE" || listing.quantity < 1) redirect(`/items/${listing.id}`);

  const quotes = PAYMENT_METHOD_KEYS.map((key) => {
    const a = calcOrder(listing.price, key);
    return { key, label: PAYMENT_METHODS[key].label, buyerFee: formatPrice(a.buyerFee), total: formatPrice(a.total) };
  });
  const a = calcOrder(listing.price, "card");

  return (
    <div className="container-page grid max-w-4xl gap-6 py-8 md:grid-cols-[1fr_340px]">
      <div className="card p-6">
        <CheckoutForm listingId={listing.id} quotes={quotes} demo={!stripeEnabled} />
      </div>
      <aside className="space-y-4">
        <div className="card p-6 text-sm">
          <div className="mb-4 flex gap-3">
            {listing.images[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={listing.images[0].url} alt="" className="h-20 w-16 rounded object-cover" />
            )}
            <div className="font-medium">{listing.title}</div>
          </div>
          <dl className="space-y-2">
            <div className="flex justify-between"><dt>Artikel</dt><dd>{formatPrice(a.itemPrice)}</dd></div>
            <div className="flex justify-between"><dt>Versand</dt><dd>{formatPrice(a.shippingFee)}</dd></div>
            <div className="flex justify-between"><dt>Gebühr (Karte)</dt><dd>{formatPrice(a.buyerFee)}</dd></div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-semibold"><dt>Gesamt (Karte)</dt><dd>{formatPrice(a.total)}</dd></div>
          </dl>
        </div>
        <FeeExplainer />
      </aside>
    </div>
  );
}
