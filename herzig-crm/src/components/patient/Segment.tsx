import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

/** Segment-Auswahl (Radio-Gruppe als Buttonreihe) */
export function Segment<T extends string>({ options, value, onChange, id, ariaLabel, className }: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
  id?: string;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div id={id} role="radiogroup" aria-label={ariaLabel} className={cn("inline-flex flex-wrap gap-1 rounded-md bg-muted p-1", className)}>
      {options.map((o) => {
        const aktiv = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={aktiv}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-[5px] px-3 py-1.5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              aktiv ? "bg-card text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
            {o.count !== undefined && <span className="ml-1.5 text-sm tabular-nums text-muted-foreground">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
