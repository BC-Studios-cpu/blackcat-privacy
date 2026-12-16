// Gemeinsame Diagramm-Bausteine (recharts)
import { useState, type ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function ChartTooltip({ active, payload, label, format }: {
  active?: boolean; payload?: { name?: string; value?: number; color?: string; dataKey?: string }[]; label?: string | number; format: (v: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const sum = payload.length > 1 ? payload.reduce((s, p) => s + (Number(p.value) || 0), 0) : null;
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-[0_6px_18px_rgba(15,42,45,0.12)]">
      {label !== undefined && <div className="mb-1 font-medium">{label}</div>}
      {payload.map((p) => (
        <div key={String(p.dataKey)} className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto pl-4 tabular-nums">{format(Number(p.value))}</span>
        </div>
      ))}
      {sum !== null && (
        <div className="mt-1 flex border-t border-border pt-1">
          <span className="text-muted-foreground">Summe</span>
          <span className="ml-auto pl-4 font-medium tabular-nums">{format(sum)}</span>
        </div>
      )}
    </div>
  );
}

export function Legende({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}

/** Karte mit Umschalter Diagramm/Tabelle */
export function ChartCard({ title, sub, legend, table, children, className }: {
  title: string; sub?: ReactNode; legend?: ReactNode; table?: { cols: string[]; rows: (string | number)[][] }; children: ReactNode; className?: string;
}) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <Card className={className}>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardTitle>{title}</CardTitle>
          {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
        </div>
        {table && (
          <div className="flex shrink-0 rounded-md bg-muted p-0.5 text-sm">
            {(["chart", "table"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn("rounded-sm px-2.5 py-1 text-muted-foreground", view === v && "bg-card text-foreground")}
              >
                {v === "chart" ? "Diagramm" : "Tabelle"}
              </button>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent>
        {view === "chart" || !table ? (
          <>
            {legend && <div className="mb-3">{legend}</div>}
            {children}
          </>
        ) : (
          <div className="max-h-[300px] overflow-y-auto">
            <Table>
              <THead>
                <TR>{table.cols.map((c, i) => <TH key={c} className={i ? "text-right" : ""}>{c}</TH>)}</TR>
              </THead>
              <TBody>
                {table.rows.map((r, i) => (
                  <TR key={i}>{r.map((c, j) => <TD key={j} className={cn("py-2", j && "text-right tabular-nums")}>{c}</TD>)}</TR>
                ))}
              </TBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
