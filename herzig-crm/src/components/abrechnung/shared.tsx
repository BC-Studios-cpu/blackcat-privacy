import type { Patient, Rechnung, Verordnung } from "@/data/types";
import type { AppStore } from "@/store/AppStore";
import { zuzahlungBetrag } from "@/lib/rules";
import { cn } from "@/lib/utils";

export const summeRechnung = (r: Rechnung) =>
  Math.round(r.positionen.reduce((s, p) => s + p.anzahl * p.einzelpreis, 0) * 100) / 100;

export type ZuzahlungStatus = "offen" | "bezahlt" | "befreit";

export interface ZuzahlungZeile {
  vo: Verordnung;
  patient: Patient;
  betrag: number;
  status: ZuzahlungStatus;
}

/** Alle GKV-Verordnungen mit Zuzahlungsstatus */
export function zuzahlungsZeilen(store: Pick<AppStore, "verordnungen" | "patienten" | "zuzahlungen">): ZuzahlungZeile[] {
  const zeilen: ZuzahlungZeile[] = [];
  for (const vo of store.verordnungen) {
    if (vo.status !== "in Behandlung" && vo.status !== "abgeschlossen" && vo.status !== "abgerechnet") continue;
    const patient = store.patienten.find((p) => p.id === vo.patientId);
    if (!patient || patient.versicherung !== "GKV") continue;
    const bezahlt = store.zuzahlungen.some((z) => z.verordnungId === vo.id);
    const status: ZuzahlungStatus = patient.zuzahlungsbefreit ? "befreit" : bezahlt ? "bezahlt" : "offen";
    zeilen.push({ vo, patient, betrag: zuzahlungBetrag(vo, patient), status });
  }
  return zeilen;
}

/** Status-Verlauf als Text-Stufen */
export function Verlauf({ status }: { status: "erstellt" | "übermittelt" | "bezahlt" }) {
  const stufen = ["erstellt", "übermittelt", "bezahlt"] as const;
  const idx = stufen.indexOf(status);
  return (
    <span className="whitespace-nowrap text-sm">
      {stufen.map((s, i) => (
        <span key={s}>
          <span className={cn(i <= idx ? "text-foreground" : "text-muted-foreground/60", i === idx && "font-medium")}>{s}</span>
          {i < stufen.length - 1 && <span className="px-1.5 text-muted-foreground/60">&rarr;</span>}
        </span>
      ))}
    </span>
  );
}
