import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { cheapestTotal } from "@/lib/fees";
import FavoriteButton from "./FavoriteButton";
import Avatar from "./Avatar";
import ProBadge from "./ProBadge";

export type CardListing = {
  id: string;
  title: string;
  price: number;
  brand: string | null;
  size: string | null;
  condition: string;
  status: string;
  images: { url: string }[];
  quantity: number;
  seller: { id: string; name: string; isBusiness: boolean };
  _count: { favorites: number };
};

export default function ListingCard({ listing, isFav }: { listing: CardListing; isFav: boolean }) {
  const img = listing.images[0]?.url;
  return (
    <div className="group">
      <Link href={`/member/${listing.seller.id}`} className="mb-2 flex items-center gap-2 text-xs text-neutral-600">
        <Avatar name={listing.seller.name} size={20} />
        <span className="truncate">{listing.seller.name}</span>
        {listing.seller.isBusiness && <ProBadge />}
      </Link>
      <Link href={`/items/${listing.id}`} className="relative block aspect-[4/5] overflow-hidden rounded-md bg-neutral-100">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={listing.title} className="h-full w-full object-cover transition group-hover:scale-[1.02]" />
        )}
        {listing.status === "ACTIVE" && listing.quantity > 1 && (
          <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-xs font-medium">{listing.quantity} verfügbar</span>
        )}
        {listing.status !== "ACTIVE" && (
          <span className="absolute left-2 top-2 rounded bg-neutral-900/80 px-2 py-0.5 text-xs font-medium text-white">
            {listing.status === "SOLD" ? "Verkauft" : "Reserviert"}
          </span>
        )}
      </Link>
      <div className="mt-2 flex items-start justify-between gap-2">
        <Link href={`/items/${listing.id}`} className="min-w-0">
          <div className="text-sm font-medium">{formatPrice(listing.price)}</div>
          <div className="text-xs text-brand-600">
            ab {formatPrice(cheapestTotal(listing.price))} inkl. Versand &amp; Schutz
          </div>
          <div className="truncate text-xs text-neutral-500">{[listing.size, listing.condition].filter(Boolean).join(" · ")}</div>
          {listing.brand && <div className="truncate text-xs text-neutral-500">{listing.brand}</div>}
        </Link>
        <FavoriteButton listingId={listing.id} isFav={isFav} count={listing._count.favorites} />
      </div>
    </div>
  );
}
