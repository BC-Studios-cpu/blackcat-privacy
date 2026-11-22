import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { cardInclude, favoriteIds, sellerRating } from "@/lib/queries";
import { timeAgo } from "@/lib/format";
import Avatar from "@/components/Avatar";
import Stars from "@/components/Stars";
import ListingCard from "@/components/ListingCard";
import ProBadge from "@/components/ProBadge";

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const member = await db.user.findUnique({ where: { id }, select: { id: true, name: true, city: true, bio: true, createdAt: true, isBusiness: true, companyName: true, legalAddress: true, vatId: true, withdrawalPolicy: true, vacationMode: true } });
  if (!member) notFound();
  const me = await getCurrentUser();
  const [listings, rating, reviews, favs] = await Promise.all([
    db.listing.findMany({ where: { sellerId: id, status: { in: ["ACTIVE", "RESERVED", "SOLD"] } }, include: cardInclude, orderBy: { createdAt: "desc" } }),
    sellerRating(id),
    db.review.findMany({ where: { targetId: id }, include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 20 }),
    favoriteIds(me?.id),
  ]);

  return (
    <div className="container-page py-8">
      <div className="mb-8 flex flex-wrap items-center gap-5">
        <Avatar name={member.name} size={96} />
        <div className="flex-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold">{member.name}{member.isBusiness && <ProBadge large />}</h1>
          {member.isBusiness && member.companyName && <div className="text-sm text-neutral-600">{member.companyName}</div>}
          {member.vacationMode && <div className="mt-1 text-sm">🌴 Gerade im Urlaub – Artikel können nicht gekauft werden.</div>}
          {rating.count > 0 ? <Stars value={rating.avg} count={rating.count} /> : <div className="text-sm text-neutral-500">Noch keine Bewertungen</div>}
          <div className="mt-1 text-sm text-neutral-500">
            {member.city && <>{member.city} · </>}Mitglied seit {member.createdAt.toLocaleDateString("de-DE", { month: "long", year: "numeric" })}
          </div>
          {member.bio && <p className="mt-2 max-w-xl text-sm">{member.bio}</p>}
        </div>
        {me?.id === member.id && <Link href="/settings" className="btn-outline">Profil bearbeiten</Link>}
      </div>

      <h2 className="mb-4 text-lg font-semibold">{listings.length} Artikel</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {listings.map((l) => <ListingCard key={l.id} listing={l} isFav={favs.has(l.id)} />)}
      </div>

      {member.isBusiness && (
        <section id="impressum" className="mt-12 max-w-2xl space-y-3 text-sm">
          <h2 className="text-lg font-semibold">Impressum</h2>
          <p className="whitespace-pre-line">{member.companyName}{"\n"}{member.legalAddress}</p>
          {member.vatId && <p>USt-IdNr.: {member.vatId}</p>}
          {member.withdrawalPolicy && (
            <details className="card p-4">
              <summary className="cursor-pointer font-medium">Widerrufsbelehrung</summary>
              <p className="mt-3 whitespace-pre-line text-neutral-700">{member.withdrawalPolicy}</p>
            </details>
          )}
        </section>
      )}

      {reviews.length > 0 && (
        <section className="mt-12 max-w-2xl">
          <h2 className="mb-4 text-lg font-semibold">Bewertungen</h2>
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r.id} className="flex gap-3">
                <Avatar name={r.author.name} size={36} />
                <div>
                  <div className="text-sm font-medium">{r.author.name} <span className="font-normal text-neutral-500">· {timeAgo(r.createdAt)}</span></div>
                  <Stars value={r.rating} />
                  {r.text && <p className="text-sm text-neutral-700">{r.text}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
