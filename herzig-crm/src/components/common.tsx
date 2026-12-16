// Gemeinsame Bausteine für alle Module
import type { ReactNode } from "react";
import { AlertTriangle, Info, XCircle, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { PruefErgebnis } from "@/lib/rules";
import type { RechnungStatus, SammelStatus, TerminStatus, Versicherungsart, VerordnungStatus, Rolle } from "@/data/types";
import { useStore } from "@/store/AppStore";
import { ROLLEN_LABEL } from "@/data/stammdaten";

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[28px] font-semibold leading-tight">{title}</h1>
        {description && <p className="mt-1 text-[15px] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Field({ label, htmlFor, required, error, hint, children, className }: {
  label: string; htmlFor?: string; required?: boolean; error?: string; hint?: string; children: ReactNode; className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="ml-0.5 text-bad" aria-hidden>*</span>}
      </Label>
      {children}
      {error ? <p className="text-sm text-bad">{error}</p> : hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

const VO_STATUS: Record<VerordnungStatus, "info" | "default" | "neutral" | "ok"> = {
  neu: "info", "in Behandlung": "default", abgeschlossen: "neutral", abgerechnet: "ok",
};
export const VoStatusBadge = ({ status }: { status: VerordnungStatus }) => <Badge variant={VO_STATUS[status]}>{status}</Badge>;

/** Farben je Terminstatus – auch im Kalender verwendet */
export const TERMIN_STATUS_STYLE: Record<TerminStatus, { label: string; badge: "ok" | "warn" | "neutral" | "bad" | "default"; block: string }> = {
  bestätigt: { label: "bestätigt", badge: "default", block: "bg-petrol-50 border-l-petrol-600 text-petrol-800" },
  offen: { label: "offen", badge: "warn", block: "bg-[#FBF3E4] border-l-[#C08523] text-[#6B430A]" },
  abgesagt: { label: "abgesagt", badge: "neutral", block: "bg-muted border-l-foreground/30 text-muted-foreground line-through" },
  "no-show": { label: "No-Show", badge: "bad", block: "bg-[#F8E5E1] border-l-bad text-[#8E3123]" },
  erledigt: { label: "erledigt", badge: "ok", block: "bg-[#EAF3EC] border-l-ok text-[#245E3C]" },
};
export const TerminStatusBadge = ({ status }: { status: TerminStatus }) => <Badge variant={TERMIN_STATUS_STYLE[status].badge}>{TERMIN_STATUS_STYLE[status].label}</Badge>;

const VERS: Record<Versicherungsart, "default" | "info" | "neutral" | "warn"> = { GKV: "default", PKV: "info", Beihilfe: "info", Selbstzahler: "neutral" };
export const VersicherungBadge = ({ art }: { art: Versicherungsart }) => <Badge variant={VERS[art]}>{art}</Badge>;

export const RechnungStatusBadge = ({ status, mahnstufe }: { status: RechnungStatus; mahnstufe?: number }) => (
  <Badge variant={status === "bezahlt" ? "ok" : status === "gemahnt" ? "bad" : "warn"}>
    {status === "gemahnt" && mahnstufe ? `${mahnstufe}. Mahnung` : status}
  </Badge>
);
export const SammelStatusBadge = ({ status }: { status: SammelStatus }) => (
  <Badge variant={status === "bezahlt" ? "ok" : status === "übermittelt" ? "info" : "warn"}>{status}</Badge>
);

export function PruefListe({ items, className }: { items: PruefErgebnis[]; className?: string }) {
  if (!items.length) return null;
  return (
    <ul className={cn("flex flex-col gap-1.5", className)}>
      {items.map((p, i) => {
        const Icon = p.level === "fehler" ? XCircle : p.level === "warnung" ? AlertTriangle : Info;
        return (
          <li
            key={i}
            className={cn(
              "flex items-start gap-2 rounded-md px-3 py-2 text-[15px]",
              p.level === "fehler" && "bg-[#F8E5E1] text-[#8E3123]",
              p.level === "warnung" && "bg-[#FBF0DC] text-[#7A4C0B]",
              p.level === "hinweis" && "bg-[#E7EEF5] text-[#34506B]",
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{p.text}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg bg-card px-6 py-14 text-center">
      <p className="text-[17px] font-medium">{title}</p>
      {text && <p className="max-w-md text-[15px] text-muted-foreground">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Zugriff je Rolle */
export const ZUGRIFF: Record<string, Rolle[]> = {
  dashboard: ["inhaber", "therapeut", "empfang"],
  patienten: ["inhaber", "therapeut", "empfang"],
  verordnungen: ["inhaber", "therapeut", "empfang"],
  kalender: ["inhaber", "therapeut", "empfang"],
  dokumentation: ["inhaber", "therapeut"],
  abrechnung: ["inhaber", "empfang"],
  auswertungen: ["inhaber"],
  einstellungen: ["inhaber"],
};

export function RoleGuard({ bereich, children }: { bereich: keyof typeof ZUGRIFF; children: ReactNode }) {
  const { rolle } = useStore();
  if (ZUGRIFF[bereich].includes(rolle)) return <>{children}</>;
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg bg-card p-8">
      <Lock className="h-6 w-6 text-muted-foreground" />
      <h1 className="text-xl font-semibold">Kein Zugriff in der Rolle „{ROLLEN_LABEL[rolle]}“</h1>
      <p className="max-w-lg text-[15px] text-muted-foreground">
        Dieser Bereich ist für die aktuelle Rolle gesperrt. Die Rechte lassen sich unter Einstellungen → Rollen & Rechte festlegen. Rolle oben rechts wechseln, um den Bereich zu sehen.
      </p>
    </div>
  );
}

/** Kennzahl im Dashboard: Wert und Beschriftung in normaler Lesereihenfolge */
export function Kennzahl({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "bad" | "warn" | "ok" }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[15px] text-muted-foreground">{label}</span>
      <span className={cn("text-[26px] font-semibold leading-none tabular-nums", tone === "bad" && "text-bad", tone === "warn" && "text-warn", tone === "ok" && "text-ok")}>{value}</span>
      {sub && <span className="text-sm text-muted-foreground">{sub}</span>}
    </div>
  );
}
