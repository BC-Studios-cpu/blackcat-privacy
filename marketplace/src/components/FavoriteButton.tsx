import { toggleFavorite } from "@/app/actions";
import { HeartIcon } from "./Icons";

export default function FavoriteButton({ listingId, isFav, count }: { listingId: string; isFav: boolean; count: number }) {
  return (
    <form action={toggleFavorite}>
      <input type="hidden" name="listingId" value={listingId} />
      <button
        className={`flex items-center gap-1 text-xs ${isFav ? "text-brand-600" : "text-neutral-500 hover:text-brand-600"}`}
        title={isFav ? "Aus Favoriten entfernen" : "Zu Favoriten"}
      >
        <HeartIcon className="h-4 w-4" filled={isFav} />
        {count > 0 && count}
      </button>
    </form>
  );
}
