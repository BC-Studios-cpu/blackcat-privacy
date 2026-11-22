import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import Avatar from "@/components/Avatar";

export const metadata = { title: "Nachrichten" };

export default async function MessagesPage() {
  const user = await requireUser("/messages");
  const convos = await db.conversation.findMany({
    where: { OR: [{ buyerId: user.id }, { sellerId: user.id }] },
    include: {
      buyer: true, seller: true,
      listing: { include: { images: { orderBy: { position: "asc" }, take: 1 } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-semibold">Nachrichten</h1>
      {convos.length === 0 ? (
        <p className="py-12 text-center text-neutral-500">Noch keine Unterhaltungen.</p>
      ) : (
        <ul className="divide-y divide-neutral-100 card">
          {convos.map((c) => {
            const other = c.buyerId === user.id ? c.seller : c.buyer;
            const last = c.messages[0];
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="flex items-center gap-3 p-4 hover:bg-neutral-50">
                  <Avatar name={other.name} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium">{other.name}</span>
                      <span className="text-xs text-neutral-500">{timeAgo(c.updatedAt)}</span>
                    </div>
                    <div className="truncate text-sm text-neutral-600">{last ? last.body : c.listing.title}</div>
                  </div>
                  {c.listing.images[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.listing.images[0].url} alt="" className="h-12 w-10 rounded object-cover" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
