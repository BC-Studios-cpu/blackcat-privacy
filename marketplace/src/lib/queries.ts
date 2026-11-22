import "server-only";
import { db } from "./db";

export const cardInclude = {
  images: { orderBy: { position: "asc" as const }, take: 1, select: { url: true } },
  seller: { select: { id: true, name: true, isBusiness: true } },
  _count: { select: { favorites: true } },
};

export async function favoriteIds(userId: string | undefined) {
  if (!userId) return new Set<string>();
  const favs = await db.favorite.findMany({ where: { userId }, select: { listingId: true } });
  return new Set(favs.map((f) => f.listingId));
}

export async function sellerRating(userId: string) {
  const agg = await db.review.aggregate({ where: { targetId: userId }, _avg: { rating: true }, _count: true });
  return { avg: agg._avg.rating ?? 0, count: agg._count };
}
