import { StarIcon } from "./Icons";

export default function Stars({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} filled={value >= i - 0.25} />
      ))}
      {count !== undefined && <span className="ml-1 text-xs text-neutral-500">({count})</span>}
    </span>
  );
}
