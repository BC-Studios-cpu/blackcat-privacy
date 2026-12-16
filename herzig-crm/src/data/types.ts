export type Versicherungsart = "GKV" | "PKV" | "Beihilfe" | "Selbstzahler";
export type Rolle = "inhaber" | "therapeut" | "empfang";

export interface Kostentraeger {
  id: string;
  name: string;
  ik: string; // Institutionskennzeichen (Demo-Werte)
  typ: "GKV" | "PKV" | "Beihilfe";
}

export interface Einwilligung {
  erteilt: boolean;
  datum?: string; // YYYY-MM-DD
}

export interface Patient {
  id: string;
  nr: string; // Patientennummer, z. B. P-10023
  anrede: "Frau" | "Herr" | "Divers";
  vorname: string;
  nachname: string;
  geburtsdatum: string; // YYYY-MM-DD
  strasse: string;
  plz: string;
  ort: string;
  telefon: string;
  email?: string;
  versicherung: Versicherungsart;
  kostentraegerId?: string; // bei GKV/PKV/Beihilfe
  versichertenNr?: string;
  zuzahlungsbefreit: boolean;
  befreitBis?: string; // YYYY-MM-DD
  hausarzt?: string;
  einwilligungen: {
    dsgvo: Einwilligung;
    sms: Einwilligung;
    email: Einwilligung;
  };
  notiz?: string;
  angelegtAm: string; // YYYY-MM-DD
}

export interface Therapeut {
  id: string;
  vorname: string;
  nachname: string;
  kuerzel: string;
  farbe: string; // Hex, für Kalender-Spalten
  qualifikationen: string[]; // z. B. MT, MLD, KG-ZNS
  wochenstunden: number;
  rolle: string; // Anzeige, z. B. "Praxisinhaberin"
}

export interface Raum {
  id: string;
  name: string;
  ausstattung: string;
}

export type Diagnosegruppe = "WS" | "EX" | "CS" | "ZN" | "PN" | "AT" | "LY";
export type HeilmittelCode = "KG" | "KG-ZNS" | "KG-Gerät" | "MT" | "MLD30" | "MLD45" | "WT";
export type Leitsymptomatik = "a" | "b" | "c" | "x"; // x = patientenindividuell
export type VerordnungStatus = "neu" | "in Behandlung" | "abgeschlossen" | "abgerechnet";

export interface Verordnung {
  id: string;
  nr: string; // z. B. VO-2026-0312
  patientId: string;
  kostentraegerId?: string;
  ausstellungsdatum: string; // YYYY-MM-DD
  arzt: string;
  lanr?: string; // lebenslange Arztnummer (Demo)
  icd10: string;
  icd10Text: string;
  diagnosegruppe?: Diagnosegruppe;
  leitsymptomatik?: Leitsymptomatik;
  leitsymptomatikText?: string;
  heilmittel?: HeilmittelCode;
  ergaenzendesHeilmittel?: HeilmittelCode;
  einheiten: number;
  frequenz: string; // z. B. "2x wöchentlich"
  doppelbehandlung: boolean;
  hausbesuch: boolean;
  blanko: boolean;
  dringlich: boolean; // Behandlungsbeginn innerhalb 14 Tagen
  therapiebericht: boolean;
  status: VerordnungStatus;
  einheitenHistorisch: number; // vor dem Kalenderzeitraum erbrachte Einheiten
  angelegtAm: string;
  sammelabrechnungId?: string;
}

export type TerminStatus = "bestätigt" | "offen" | "abgesagt" | "no-show" | "erledigt";

export interface Dokumentation {
  notiz: string;
  befund: string;
  schmerzVorher: number; // 0–10
  schmerzNachher: number; // 0–10
  massnahmen: string;
  unterschrift?: string; // Data-URL (PNG)
  bestaetigtAm?: string; // ISO
  dokumentiertVon: string; // Therapeut-ID
}

export interface Termin {
  id: string;
  patientId: string;
  therapeutId: string;
  raumId: string;
  verordnungId?: string;
  start: string; // lokale ISO-Zeit YYYY-MM-DDTHH:MM
  dauerMin: number;
  heilmittel: HeilmittelCode | "Privat" | "Erstbefund";
  status: TerminStatus;
  smsGesendetAm?: string;
  serieId?: string;
  doku?: Dokumentation;
}

export interface ZuzahlungZahlung {
  verordnungId: string;
  bezahltAm: string; // YYYY-MM-DD
  zahlart: "bar" | "EC-Karte" | "Überweisung";
  quittungNr: string;
}

export type SammelStatus = "erstellt" | "übermittelt" | "bezahlt";
export interface Sammelabrechnung {
  id: string;
  nr: string;
  erstelltAm: string;
  status: SammelStatus;
  uebermitteltAm?: string;
  bezahltAm?: string;
  verordnungIds: string[];
  summeBrutto: number; // Behandlungskosten
  summeZuzahlung: number;
  summeNetto: number; // an Kasse = Brutto - Zuzahlung
}

export interface RechnungsPosition {
  bezeichnung: string;
  anzahl: number;
  einzelpreis: number;
}
export type RechnungStatus = "offen" | "bezahlt" | "gemahnt";
export interface Rechnung {
  id: string;
  nr: string; // RE-2026-0123
  patientId: string;
  datum: string;
  faelligAm: string;
  positionen: RechnungsPosition[];
  status: RechnungStatus;
  mahnstufe: 0 | 1 | 2 | 3;
  bezahltAm?: string;
  zahlungslinkGesendetAm?: string;
  verordnungId?: string;
}

/** Wochenkennzahlen für Auswertungen (Historie) */
export interface WochenKennzahl {
  wocheStart: string; // Montag YYYY-MM-DD
  umsatzGkv: number;
  umsatzPrivat: number;
  umsatzSelbst: number;
  absetzungen: number; // von GKV abgesetzte Beträge
  termine: number;
  noShows: number;
  absagen: number;
  belegtStd: Record<string, number>; // je Therapeut
  kapazitaetStd: Record<string, number>;
  diagnosegruppen: Record<Diagnosegruppe, number>;
}

export interface Preis {
  code: HeilmittelCode;
  bezeichnung: string;
  dauer: string;
  gkv: number;
  privat: number;
}

export interface Praxis {
  name: string;
  inhaber: string;
  strasse: string;
  plzOrt: string;
  telefon: string;
  email: string;
  ik: string;
  steuernr: string;
  bank: string;
  iban: string;
  oeffnungszeiten: string;
}
