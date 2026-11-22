import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import SellForm from "@/components/SellForm";

export const metadata = { title: "Artikel bearbeiten" };

export default async function EditPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ copied?: string }>;
}) {
  const { id } = await params;
  const { copied } = await searchParams;
  const user = await requireUser(`/items/${id}/edit`);
  const listing = await db.listing.findUnique({
    where: { id },
    include: { images: { orderBy: { position: "asc" }, select: { id: true, url: true } } },
  });
  if (!listing || listing.sellerId !== user.id || listing.status === "DELETED") notFound();
  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-semibold">Artikel bearbeiten</h1>
      {copied && <p className="mb-6 rounded-md bg-green-50 p-3 text-sm text-green-900">Kopie erstellt – passe Größe, Fotos oder Preis an und speichere.</p>}
      <SellForm listing={listing} />
    </div>
  );
}
