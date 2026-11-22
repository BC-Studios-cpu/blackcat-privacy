import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { categoryLabel } from "@/lib/config";
import { formatPrice, timeAgo } from "@/lib/format";
import { cheapestTotal } from "@/lib/fees";
import { cardInclude, favoriteIds, sellerRating } from "@/lib/queries";
import { deleteListing, duplicateListing, startConversation, toggleFavorite } from "@/app/actions";
import ProBadge from "@/components/ProBadge";
import Gallery from "@/components/Gallery";
import Avatar from "@/components/Avatar";
import Stars from "@/components/Stars";
import ListingCard from "@/components/ListingCard";
import { HeartIcon, ShieldIcon } from "@/components/Icons";

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await db.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { position: "asc" } },
      seller: { select: { id: true, name: true, city: true, createdAt: true, isBusiness: true, companyName: true, vacationMode: true } },
      _count: { select: { favorites: true } },
    },
  });
  if (!listing || listing.status === "DELETED") notFound();

  const user = await getCurrentUser();
  if (user?.id !== listing.sellerId) {
    await db.listing.update({ where: { id }, data: { viewCount: { increment: 1 } } });
  }
  const [favs, rating, more] = await Promise.all([
    favoriteIds(user?.id),
    sellerRating(listing.seller.id),
    db.listing.findMany({
      where: { sellerId: listing.sellerId, status: "ACTIVE", id: { not: listing.id } },
      include: cardInclude,
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const isOwner = user?.id === listing.sellerId;
  const isFav = favs.has(listing.id);
  const details: [string, string | null][] = [
    ["Marke", listing.brand],
    ["Größe", listing.size],
    ["Zustand", listing.condition],
    ["Farbe", listing.color],
    ["Verfügbar", listing.status === "ACTIVE" && listing.quantity > 1 ? `${listing.quantity} Stück` : null],
    ["Kategorie", categoryLabel(listing.category)],
    ["Hochgeladen", timeAgo(listing.createdAt)],
  ];

  return (
    <div className="container-page py-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_360px]">
        <div className="mx-auto w-full max-w-xl">
          <Gallery images={listing.images.map((i) => i.url)} alt={listing.title} />
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <div className="text-2xl font-semibold">{formatPrice(listing.price)}</div>
            <div className="mt-1 flex items-center gap-1 text-sm text-brand-600">
              <ShieldIcon className="h-4 w-4" />
              ab {formatPrice(cheapestTotal(listing.price))} inkl. Versand, Käuferschutz &amp; Zahlung
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-y-2 border-y border-neutral-100 py-4 text-sm">
              {details.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-neutral-500">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <h1 className="mt-4 font-semibold">{listing.title}</h1>
            <p className="mt-2 whitespace-pre-line text-sm text-neutral-700">{listing.description}</p>

            <div className="mt-5 space-y-2">
              {listing.status !== "ACTIVE" ? (
                <div className="rounded-md bg-neutral-100 p-3 text-center text-sm font-medium">
                  {listing.status === "SOLD" ? "Dieser Artikel wurde verkauft" : "Dieser Artikel ist reserviert"}
                </div>
              ) : null}
              {isOwner && (
                <div className="space-y-2">
                  <Link href={`/items/${listing.id}/edit`} className="btn-primary w-full">Bearbeiten</Link>
                  <div className="grid grid-cols-2 gap-2">
                    <form action={duplicateListing}>
                      <input type="hidden" name="id" value={listing.id} />
                      <button className="btn-outline w-full">Duplizieren</button>
                    </form>
                    <form action={deleteListing}>
                      <input type="hidden" name="id" value={listing.id} />
                      <button className="btn-ghost w-full text-brand-600">Löschen</button>
                    </form>
                  </div>
                  <p className="text-center text-xs text-neutral-500">{listing.viewCount} Aufrufe · {listing._count.favorites} Favoriten</p>
                </div>
              )}
              {!isOwner && listing.status === "ACTIVE" && listing.seller.vacationMode && (
                <div className="rounded-md bg-neutral-100 p-3 text-center text-sm">Der Verkäufer ist gerade im Urlaub 🌴</div>
              )}
              {!isOwner && listing.status === "ACTIVE" && !listing.seller.vacationMode && (
                <>
                  <Link href={`/checkout/${listing.id}`} className="btn-primary w-full py-3">Kaufen</Link>
                  <form action={startConversation}>
                    <input type="hidden" name="listingId" value={listing.id} />
                    <button className="btn-outline w-full py-3">Nachricht senden</button>
                  </form>
                </>
              )}
              {!isOwner && listing.status !== "ACTIVE" && (
                <form action={startConversation}>
                  <input type="hidden" name="listingId" value={listing.id} />
                  <button className="btn-outline w-full">Verkäufer fragen</button>
                </form>
              )}
              <form action={toggleFavorite}>
                <input type="hidden" name="listingId" value={listing.id} />
                <button className={`btn-ghost w-full ${isFav ? "text-brand-600" : ""}`}>
                  <HeartIcon className="h-4 w-4" filled={isFav} />
                  {isFav ? "Favorisiert" : "Favorit"} ({listing._count.favorites})
                </button>
              </form>
            </div>
          </div>

          <div className="card flex items-start gap-3 p-4 text-sm">
            <ShieldIcon className="h-6 w-6 shrink-0 text-brand-600" />
            <p className="text-neutral-600">
              <span className="font-medium text-neutral-900">Fairer Käuferschutz</span> – dein Geld wird erst an den Verkäufer
              ausgezahlt, wenn du den Erhalt bestätigst. <Link href="/kaeuferschutz" className="text-brand-600 underline">Mehr erfahren</Link>
            </p>
          </div>
          {listing.seller.isBusiness && (
            <div className="card p-4 text-xs text-neutral-600">
              <span className="font-medium text-neutral-900">Gewerblicher Verkäufer:</span> {listing.seller.companyName}. Es gilt
              das gesetzliche Widerrufsrecht von 14 Tagen.{" "}
              <Link href={`/member/${listing.seller.id}#impressum`} className="text-brand-600 underline">Impressum &amp; Widerrufsbelehrung</Link>
            </div>
          )}

          <Link href={`/member/${listing.seller.id}`} className="card flex items-center gap-3 p-4 hover:bg-neutral-50">
            <Avatar name={listing.seller.name} size={48} />
            <div>
              <div className="flex items-center gap-2 font-medium">{listing.seller.name}{listing.seller.isBusiness && <ProBadge />}</div>
              {rating.count > 0 ? <Stars value={rating.avg} count={rating.count} /> : <div className="text-xs text-neutral-500">Noch keine Bewertungen</div>}
              {listing.seller.city && <div className="text-xs text-neutral-500">{listing.seller.city}</div>}
            </div>
          </Link>
        </aside>
      </div>

      {more.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">Mehr von {listing.seller.name}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {more.map((l) => <ListingCard key={l.id} listing={l} isFav={favs.has(l.id)} />)}
          </div>
        </section>
      )}
    </div>
  );
}
