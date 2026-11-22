import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { calcOrder } from "@/lib/fees";
import { formatPrice } from "@/lib/format";
import { stripeEnabled } from "@/lib/stripe";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata = { title: "Kasse" };

export default async function CheckoutPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  const user = await requireUser(`/checkout/${listingId}`);
  const listing = await db.listing.findUnique({
    where: { id: listingId },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
  if (!listing || listing.status === "DELETED") notFound();
  if (listing.sellerId === user.id || listing.status !== "ACTIVE") redirect(`/items/${listing.id}`);
  const a = calcOrder(listing.price);

  return (
    <div className="container-page grid max-w-4xl gap-6 py-8 md:grid-cols-[1fr_320px]">
      <div className="card p-6">
        <h1 className="mb-4 text-xl font-semibold">Lieferadresse</h1>
        <CheckoutForm listingId={listing.id} total={formatPrice(a.total)} demo={!stripeEnabled} />
      </div>
      <aside className="card h-fit p-6 text-sm">
        <div className="mb-4 flex gap-3">
          {listing.images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={listing.images[0].url} alt="" className="h-20 w-16 rounded object-cover" />
          )}
          <div className="font-medium">{listing.title}</div>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between"><dt>Artikel</dt><dd>{formatPrice(a.itemPrice)}</dd></div>
          <div className="flex justify-between"><dt>Käuferschutz</dt><dd>{formatPrice(a.buyerProtectionFee)}</dd></div>
          <div className="flex justify-between"><dt>Versand</dt><dd>{formatPrice(a.shippingFee)}</dd></div>
          <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-semibold"><dt>Gesamt</dt><dd>{formatPrice(a.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
