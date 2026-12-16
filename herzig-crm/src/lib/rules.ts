// Fachregeln der Demo: Kosten, Zuzahlung, Verordnungs-Prüfungen.
import type { Patient, Termin, Verordnung } from "@/data/types";
import { HAUSBESUCH_ZUSCHLAG, preis, ZUZAHLUNG_PAUSCHALE, ZUZAHLUNG_PROZENT } from "@/data/stammdaten";
import { addDays, datum, diffDays, isoDay, startOfDay, toDate } from "./format";

const round2 = (v: number) => Math.round(v * 100) / 100;

/** Preis einer Einheit (GKV-Satz) inkl. Doppelbehandlung, ergänzendem Heilmittel, Hausbesuch */
export function preisProEinheit(vo: Verordnung, privat = false): number {
  const p = preis(vo.heilmittel);
  if (!p) return 0;
  const basis = privat ? p.privat : p.gkv;
  let e = basis * (vo.doppelbehandlung ? 2 : 1);
  const erg = preis(vo.ergaenzendesHeilmittel);
  if (erg) e += privat ? erg.privat : erg.gkv;
  if (vo.hausbesuch) e += privat ? HAUSBESUCH_ZUSCHLAG.privat : HAUSBESUCH_ZUSCHLAG.gkv;
  return round2(e);
}

/** Behandlungskosten der gesamten Verordnung (GKV-Sätze) */
export function behandlungsKosten(vo: Verordnung): number {
  return round2(preisProEinheit(vo) * vo.einheiten);
}

/** Zuzahlung: 10 % der Behandlungskosten + 15 € je Verordnung (Regel ab 01.01.2027). Befreite: 0 €. Nur GKV. */
export function zuzahlungBetrag(vo: Verordnung, patient?: Patient): number {
  if (!patient || patient.versicherung !== "GKV" || patient.zuzahlungsbefreit) return 0;
  return round2(behandlungsKosten(vo) * ZUZAHLUNG_PROZENT + ZUZAHLUNG_PAUSCHALE);
}

export function zuzahlungAufschluesselung(vo: Verordnung, patient?: Patient) {
  const kosten = behandlungsKosten(vo);
  const befreit = !!patient?.zuzahlungsbefreit;
  const prozent = befreit ? 0 : round2(kosten * ZUZAHLUNG_PROZENT);
  const pauschale = befreit ? 0 : ZUZAHLUNG_PAUSCHALE;
  return { kosten, prozent, pauschale, summe: round2(prozent + pauschale), befreit };
}

/** Termine, die eine Einheit verbrauchen (erledigt) */
export function einheitenVerbraucht(vo: Verordnung, termine: Termin[]): number {
  return vo.einheitenHistorisch + termine.filter((t) => t.verordnungId === vo.id && t.status === "erledigt").length;
}
/** Geplante, noch nicht erbrachte Termine */
export function einheitenGeplant(vo: Verordnung, termine: Termin[]): number {
  return termine.filter((t) => t.verordnungId === vo.id && (t.status === "bestätigt" || t.status === "offen")).length;
}

export function behandlungsbeginn(vo: Verordnung, termine: Termin[]): string | undefined {
  if (vo.einheitenHistorisch > 0) return vo.ausstellungsdatum; // Beginn liegt vor dem Kalenderzeitraum
  const erste = termine
    .filter((t) => t.verordnungId === vo.id && t.status !== "abgesagt" && t.status !== "no-show")
    .sort((a, b) => a.start.localeCompare(b.start))[0];
  return erste?.start.slice(0, 10);
}

/** Spätester Behandlungsbeginn: 28 Tage nach Ausstellung, bei dringlichem Behandlungsbedarf 14 Tage */
export function fristEnde(vo: Verordnung): string {
  return isoDay(addDays(toDate(vo.ausstellungsdatum), vo.dringlich ? 14 : 28));
}

export type PruefLevel = "fehler" | "warnung" | "hinweis";
export interface PruefErgebnis {
  level: PruefLevel;
  feld?: keyof Verordnung | "kostentraeger";
  text: string;
}

export const PFLICHTFELDER: { feld: keyof Verordnung; label: string }[] = [
  { feld: "ausstellungsdatum", label: "Ausstellungsdatum" },
  { feld: "icd10", label: "ICD-10-Code" },
  { feld: "diagnosegruppe", label: "Diagnosegruppe" },
  { feld: "leitsymptomatik", label: "Leitsymptomatik" },
  { feld: "heilmittel", label: "Heilmittel" },
  { feld: "einheiten", label: "Anzahl Einheiten" },
  { feld: "frequenz", label: "Therapiefrequenz" },
  { feld: "arzt", label: "Verordnender Arzt" },
];

/** Automatischer Verordnungs-Check */
export function pruefeVerordnung(vo: Partial<Verordnung>, patient: Patient | undefined, termine: Termin[]): PruefErgebnis[] {
  const res: PruefErgebnis[] = [];
  const heute = startOfDay(new Date());

  // Pflichtangaben
  PFLICHTFELDER.forEach(({ feld, label }) => {
    const v = vo[feld];
    if (v === undefined || v === null || v === "" || (feld === "einheiten" && !(Number(v) > 0))) {
      res.push({ level: "fehler", feld, text: `Pflichtangabe fehlt: ${label}` });
    }
  });
  if (patient && patient.versicherung !== "Selbstzahler" && !vo.kostentraegerId) {
    res.push({ level: "fehler", feld: "kostentraeger", text: "Pflichtangabe fehlt: Kostenträger" });
  }
  if (vo.icd10 && !/^[A-Z]\d{2}(\.\d{1,2})?$/.test(vo.icd10)) {
    res.push({ level: "fehler", feld: "icd10", text: `ICD-10-Code „${vo.icd10}“ ist formal ungültig (Beispiel: M54.5)` });
  }
  if (vo.blanko && vo.frequenz && vo.frequenz !== "nach therapeutischem Ermessen") {
    res.push({ level: "hinweis", feld: "frequenz", text: "Blankoverordnung: Frequenz und Menge legt die Praxis fest" });
  }
  if (vo.ausstellungsdatum) {
    const aus = toDate(vo.ausstellungsdatum);
    if (aus.getTime() > heute.getTime()) {
      res.push({ level: "fehler", feld: "ausstellungsdatum", text: "Ausstellungsdatum liegt in der Zukunft" });
    }
    const voll = vo as Verordnung;
    const beginn = vo.id ? behandlungsbeginn(voll, termine) : undefined;
    const ende = fristEnde(voll);
    const rest = diffDays(ende, heute);
    if (!beginn && vo.status !== "abgeschlossen" && vo.status !== "abgerechnet") {
      if (rest < 0) {
        res.push({ level: "fehler", feld: "ausstellungsdatum", text: `Behandlungsbeginn-Frist überschritten (Frist endete am ${datum(ende)}). Neue Verordnung beim Arzt anfordern.` });
      } else if (rest <= 7) {
        res.push({ level: "warnung", feld: "ausstellungsdatum", text: `Behandlungsbeginn bis spätestens ${datum(ende)} (noch ${rest} ${rest === 1 ? "Tag" : "Tage"})` });
      }
    } else if (beginn && diffDays(beginn, ende) > 0) {
      res.push({ level: "fehler", feld: "ausstellungsdatum", text: `Erster Termin am ${datum(beginn)} liegt nach der Frist (${datum(ende)})` });
    }
  }
  if (vo.id && vo.einheiten) {
    const voll = vo as Verordnung;
    const used = einheitenVerbraucht(voll, termine);
    const geplant = einheitenGeplant(voll, termine);
    if (used >= vo.einheiten && vo.status === "in Behandlung") {
      res.push({ level: "warnung", feld: "einheiten", text: `Alle ${vo.einheiten} Einheiten verbraucht – Verordnung abschließen oder Folgeverordnung anfordern` });
    }
    if (used + geplant > vo.einheiten) {
      res.push({ level: "warnung", feld: "einheiten", text: `${used + geplant - vo.einheiten} geplante(r) Termin(e) ohne verfügbare Einheit` });
    } else if (vo.status === "in Behandlung" && vo.einheiten - used === 1) {
      res.push({ level: "hinweis", feld: "einheiten", text: "Nur noch 1 Einheit verfügbar" });
    }
  }
  return res;
}

export function hatFehler(p: PruefErgebnis[]) {
  return p.some((x) => x.level === "fehler");
}
