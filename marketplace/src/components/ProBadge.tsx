export default function ProBadge({ large = false }: { large?: boolean }) {
  return (
    <span
      title="Gewerblicher Verkäufer – es gilt das gesetzliche Widerrufsrecht"
      className={`inline-flex items-center rounded bg-neutral-900 font-semibold uppercase tracking-wide text-white ${large ? "px-2 py-0.5 text-xs" : "px-1 text-[9px] leading-4"}`}
    >
      Pro
    </span>
  );
}
