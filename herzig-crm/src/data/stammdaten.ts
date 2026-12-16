import type { Kostentraeger, Praxis, Preis, Raum, Therapeut, Diagnosegruppe, HeilmittelCode } from "./types";

// Alle Angaben sind Platzhalter bzw. erfundene Demo-Werte.
export const PRAXIS: Praxis = {
  name: "Herzig Physiotherapie",
  inhaber: "[Name Praxisinhaber/in]",
  strasse: "[Straße Hausnummer]",
  plzOrt: "[PLZ Ort]",
  telefon: "[Telefonnummer]",
  email: "[E-Mail-Adresse]",
  ik: "[IK-Nummer, 9-stellig]",
  steuernr: "[Steuernummer]",
  bank: "[Bank]",
  iban: "[IBAN]",
  oeffnungszeiten: "Mo–Do 07:30–19:00, Fr 07:30–15:00",
};

export const THERAPEUTEN: Therapeut[] = [
  { id: "t1", vorname: "Katrin", nachname: "Lehmann", kuerzel: "KL", farbe: "#1F6F78", qualifikationen: ["KG", "MT", "MLD"], wochenstunden: 30, rolle: "Fachliche Leitung" },
  { id: "t2", vorname: "Jonas", nachname: "Becker", kuerzel: "JB", farbe: "#4A6B8A", qualifikationen: ["KG", "KG-ZNS", "KG-Gerät"], wochenstunden: 40, rolle: "Physiotherapeut" },
  { id: "t3", vorname: "Miriam", nachname: "Schulte", kuerzel: "MS", farbe: "#6B7A3A", qualifikationen: ["KG", "MLD"], wochenstunden: 25, rolle: "Physiotherapeutin" },
  { id: "t4", vorname: "David", nachname: "Krüger", kuerzel: "DK", farbe: "#8A5A44", qualifikationen: ["KG", "MT", "KG-Gerät"], wochenstunden: 40, rolle: "Physiotherapeut" },
];

/** Behandlungszeiten je Therapeut (Stunde dezimal), Mo–Fr; Fr verkürzt */
export const SCHICHTEN: Record<string, { raumId: string; von: number; bis: number; freitagBis: number }> = {
  t1: { raumId: "r1", von: 7.5, bis: 13.5, freitagBis: 12.5 },
  t3: { raumId: "r1", von: 13.5, bis: 18.5, freitagBis: 15 },
  t2: { raumId: "r2", von: 8, bis: 16.5, freitagBis: 14 },
  t4: { raumId: "r3", von: 9, bis: 17.5, freitagBis: 15 },
};

export const RAEUME: Raum[] = [
  { id: "r1", name: "Raum 1", ausstattung: "Behandlungsliege, MT-Bank, Lymphdrainage" },
  { id: "r2", name: "Raum 2", ausstattung: "Behandlungsliege, Bobath-Liege, Spiegel" },
  { id: "r3", name: "Trainingsraum", ausstattung: "Seilzug, Beinpresse, Laufband (KG-Gerät)" },
];

export const KOSTENTRAEGER: Kostentraeger[] = [
  { id: "k1", name: "AOK", ik: "108 310 400", typ: "GKV" },
  { id: "k2", name: "Techniker Krankenkasse", ik: "101 575 519", typ: "GKV" },
  { id: "k3", name: "BARMER", ik: "104 940 005", typ: "GKV" },
  { id: "k4", name: "DAK-Gesundheit", ik: "105 830 016", typ: "GKV" },
  { id: "k5", name: "IKK classic", ik: "107 202 793", typ: "GKV" },
  { id: "k6", name: "KKH Kaufmännische Krankenkasse", ik: "102 171 012", typ: "GKV" },
  { id: "k7", name: "hkk Krankenkasse", ik: "103 170 002", typ: "GKV" },
  { id: "k8", name: "Debeka Krankenversicherung", ik: "168 141 347", typ: "PKV" },
  { id: "k9", name: "Allianz Private Krankenversicherung", ik: "168 140 950", typ: "PKV" },
  { id: "k10", name: "Signal Iduna Krankenversicherung", ik: "168 141 222", typ: "PKV" },
  { id: "k11", name: "Beihilfestelle (Landesamt für Besoldung)", ik: "—", typ: "Beihilfe" },
];

export const PREISE: Preis[] = [
  { code: "KG", bezeichnung: "Krankengymnastik", dauer: "15–25 Min.", gkv: 32.46, privat: 42.0 },
  { code: "KG-ZNS", bezeichnung: "KG-ZNS nach Bobath/PNF", dauer: "25–35 Min.", gkv: 56.77, privat: 68.0 },
  { code: "KG-Gerät", bezeichnung: "Gerätegestützte Krankengymnastik", dauer: "60 Min.", gkv: 52.8, privat: 62.0 },
  { code: "MT", bezeichnung: "Manuelle Therapie", dauer: "15–25 Min.", gkv: 38.96, privat: 48.0 },
  { code: "MLD30", bezeichnung: "Manuelle Lymphdrainage 30 Min.", dauer: "30 Min.", gkv: 46.48, privat: 52.0 },
  { code: "MLD45", bezeichnung: "Manuelle Lymphdrainage 45 Min.", dauer: "45 Min.", gkv: 69.72, privat: 76.0 },
  { code: "WT", bezeichnung: "Wärmetherapie (ergänzend)", dauer: "20–30 Min.", gkv: 11.12, privat: 16.0 },
];
export const HAUSBESUCH_ZUSCHLAG = { gkv: 24.18, privat: 30.0 };
export const ZUZAHLUNG_PAUSCHALE = 15; // € je Verordnung (Regel ab 01.01.2027)
export const ZUZAHLUNG_PROZENT = 0.1;

export const preis = (code?: HeilmittelCode) => PREISE.find((p) => p.code === code);

export const HEILMITTEL_DAUER: Record<string, number> = {
  KG: 30, "KG-ZNS": 45, "KG-Gerät": 60, MT: 30, MLD30: 30, MLD45: 60, WT: 30, Privat: 30, Erstbefund: 45,
};

export const DIAGNOSEGRUPPEN: { code: Diagnosegruppe; text: string }[] = [
  { code: "WS", text: "Erkrankungen der Wirbelsäule" },
  { code: "EX", text: "Erkrankungen der Extremitäten und des Beckens" },
  { code: "CS", text: "Chronifiziertes Schmerzsyndrom" },
  { code: "ZN", text: "ZNS-Erkrankungen einschließlich des Rückenmarks" },
  { code: "PN", text: "Periphere Nervenläsionen" },
  { code: "AT", text: "Störungen der Atmung" },
  { code: "LY", text: "Lymphabflussstörungen" },
];

export const LEITSYMPTOMATIK: Record<string, string> = {
  a: "a) Schädigung/Störung der Gelenkfunktion",
  b: "b) Schädigung/Störung der Muskelfunktion",
  c: "c) Schädigung/Störung der Sensomotorik / Schmerzen",
  x: "patientenindividuelle Leitsymptomatik",
};

export const FREQUENZEN = ["1x wöchentlich", "1–2x wöchentlich", "2x wöchentlich", "2–3x wöchentlich", "3x wöchentlich"];

export const ICD10: { code: string; text: string; gruppe: Diagnosegruppe }[] = [
  { code: "M54.5", text: "Kreuzschmerz", gruppe: "WS" },
  { code: "M54.2", text: "Zervikalneuralgie", gruppe: "WS" },
  { code: "M51.2", text: "Sonstige näher bezeichnete Bandscheibenverlagerung", gruppe: "WS" },
  { code: "M53.1", text: "Zervikobrachial-Syndrom", gruppe: "WS" },
  { code: "M47.86", text: "Sonstige Spondylose, Lumbalbereich", gruppe: "WS" },
  { code: "M75.1", text: "Läsionen der Rotatorenmanschette", gruppe: "EX" },
  { code: "M17.1", text: "Sonstige primäre Gonarthrose", gruppe: "EX" },
  { code: "M16.1", text: "Sonstige primäre Koxarthrose", gruppe: "EX" },
  { code: "S83.53", text: "Riss des vorderen Kreuzbandes", gruppe: "EX" },
  { code: "Z96.65", text: "Vorhandensein einer Kniegelenkendoprothese", gruppe: "EX" },
  { code: "S82.6", text: "Fraktur des Außenknöchels", gruppe: "EX" },
  { code: "M79.70", text: "Fibromyalgie, mehrere Lokalisationen", gruppe: "CS" },
  { code: "I69.3", text: "Folgen eines Hirninfarktes", gruppe: "ZN" },
  { code: "G20.1", text: "Primäres Parkinson-Syndrom", gruppe: "ZN" },
  { code: "G35.1", text: "Multiple Sklerose mit schubförmigem Verlauf", gruppe: "ZN" },
  { code: "G56.0", text: "Karpaltunnel-Syndrom", gruppe: "PN" },
  { code: "J44.9", text: "Chronische obstruktive Lungenkrankheit", gruppe: "AT" },
  { code: "I89.0", text: "Lymphödem, andernorts nicht klassifiziert", gruppe: "LY" },
  { code: "I97.2", text: "Lymphödem nach Mastektomie", gruppe: "LY" },
];

export const ROLLEN_LABEL = { inhaber: "Praxisinhaber", therapeut: "Therapeut", empfang: "Empfang" } as const;
