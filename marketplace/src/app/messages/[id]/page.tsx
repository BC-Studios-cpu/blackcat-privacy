import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { sendMessage } from "@/app/actions";
import Avatar from "@/components/Avatar";

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/messages/${id}`);
  const convo = await db.conversation.findUnique({
    where: { id },
    include: {
      buyer: true, seller: true,
      listing: { include: { images: { orderBy: { position: "asc" }, take: 1 } } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!convo || (convo.buyerId !== user.id && convo.sellerId !== user.id)) notFound();
  const other = convo.buyerId === user.id ? convo.seller : convo.buyer;
  const isBuyer = convo.buyerId === user.id;

  return (
    <div className="container-page flex max-w-3xl flex-col py-6" style={{ minHeight: "70vh" }}>
      <div className="card mb-4 flex items-center gap-3 p-3">
        <Avatar name={other.name} size={40} />
        <div className="flex-1 font-medium">{other.name}</div>
        <Link href={`/items/${convo.listingId}`} className="flex items-center gap-2 text-sm">
          {convo.listing.images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={convo.listing.images[0].url} alt="" className="h-12 w-10 rounded object-cover" />
          )}
          <div>
            <div className="max-w-[160px] truncate">{convo.listing.title}</div>
            <div className="font-medium">{formatPrice(convo.listing.price)}</div>
          </div>
        </Link>
        {isBuyer && convo.listing.status === "ACTIVE" && (
          <Link href={`/checkout/${convo.listingId}`} className="btn-primary">Kaufen</Link>
        )}
      </div>

      <div className="flex-1 space-y-2 py-4">
        {convo.messages.length === 0 && <p className="text-center text-sm text-neutral-500">Schreib die erste Nachricht.</p>}
        {convo.messages.map((m) => {
          const mine = m.senderId === user.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] whitespace-pre-line rounded-2xl px-4 py-2 text-sm ${mine ? "bg-brand-600 text-white" : "bg-neutral-100"}`}>
                {m.body}
                <div className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-neutral-500"}`}>
                  {m.createdAt.toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form action={sendMessage} className="sticky bottom-0 flex gap-2 bg-white py-3">
        <input type="hidden" name="conversationId" value={convo.id} />
        <input name="body" required autoComplete="off" placeholder="Nachricht schreiben…" className="input" />
        <button className="btn-primary">Senden</button>
      </form>
      <p className="text-center text-xs text-neutral-500">
        Bezahle nur über den Kaufen-Button – nur dann bist du durch den Käuferschutz abgesichert.
      </p>
    </div>
  );
}
