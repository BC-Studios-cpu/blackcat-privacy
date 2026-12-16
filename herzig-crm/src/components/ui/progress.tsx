import { cn } from "@/lib/utils";

/** Einfacher Fortschrittsbalken; tone steuert die Farbe */
export function Progress({ value, max = 100, tone = "primary", className }: { value: number; max?: number; tone?: "primary" | "warn" | "bad" | "ok"; className?: string }) {
  const p = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  const color = { primary: "bg-primary", warn: "bg-warn", bad: "bg-bad", ok: "bg-ok" }[tone];
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)} role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className={cn("h-full rounded-full transition-[width] duration-200", color)} style={{ width: `${p}%` }} />
    </div>
  );
}
