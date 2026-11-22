import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cardInclude } from "@/lib/queries";
import ListingCard from "@/components/ListingCard";

export const metadata = { title: "Favoriten" };

export default async function FavoritesPage() {
  const user = await requireUser("/favorites");
  const favs = await db.favorite.findMany({
    where: { userId: user.id, listing: { status: { not: "DELETED" } } },
    include: { listing: { include: cardInclude } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-semibold">Favoriten</h1>
      {favs.length === 0 ? (
        <p className="py-12 text-center text-neutral-500">Du hast noch keine Favoriten.</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {favs.map((f) => <ListingCard key={f.listingId} listing={f.listing} isFav />)}
        </div>
      )}
    </div>
  );
}
