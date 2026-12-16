// Erzeugt deterministische, erfundene Demo-Daten relativ zum heutigen Datum.
// Keine echten Personendaten.
import type {
  Diagnosegruppe, HeilmittelCode, Patient, Rechnung, Sammelabrechnung, Termin, Verordnung,
  VerordnungStatus, WochenKennzahl, ZuzahlungZahlung, Versicherungsart, Leitsymptomatik,
} from "./types";
import { ICD10, KOSTENTRAEGER, SCHICHTEN, THERAPEUTEN, HEILMITTEL_DAUER, FREQUENZEN, PREISE } from "./stammdaten";
import { addDays, isoDay, isoLocal, startOfDay, startOfWeek } from "@/lib/format";
import { behandlungsKosten, zuzahlungBetrag } from "@/lib/rules";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VORNAMEN_W = ["Sabine", "Monika", "Petra", "Claudia", "Andrea", "Birgit", "Julia", "Laura", "Sophie", "Hannah", "Lea", "Marie", "Ingrid", "Renate", "Gisela", "Ursula", "Karin", "Nicole", "Stefanie", "Melanie", "Johanna", "Elisabeth", "Anja", "Tanja", "Christine", "Heike", "Lisa", "Emma", "Frieda", "Margarete"];
const VORNAMEN_M = ["Thomas", "Michael", "Andreas", "Stefan", "Frank", "Jürgen", "Klaus", "Peter", "Wolfgang", "Markus", "Tobias", "Florian", "Lukas", "Felix", "Maximilian", "Bernd", "Dieter", "Uwe", "Ralf", "Martin", "Sebastian", "Daniel", "Christian", "Matthias", "Holger", "Karl-Heinz", "Manfred", "Jan", "Paul", "Niklas"];
const NACHNAMEN = ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Schulz", "Hoffmann", "Koch", "Richter", "Klein", "Wolf", "Schröder", "Neumann", "Schwarz", "Zimmermann", "Braun", "Hartmann", "Lange", "Werner", "Krause", "Meier", "Schmitt", "Köhler", "Maier", "Frank", "Albrecht", "Vogel", "Stein", "Jäger", "Otto", "Sommer", "Groß", "Seidel", "Heinrich", "Brandt", "Haas", "Schreiber", "Graf", "Dietrich", "Ziegler", "Kuhn", "Pohl", "Engel", "Horn", "Busch", "Bergmann", "Thomas", "Voigt", "Sauer", "Arnold", "Wolff", "Pfeiffer", "Roth", "Beck", "Lorenz", "Baumann", "Franke", "Winkler"];
const STRASSEN = ["Lindenstraße", "Bahnhofstraße", "Gartenweg", "Am Mühlbach", "Schulstraße", "Kirchplatz", "Ahornweg", "Birkenallee", "Rosenstraße", "Feldstraße", "Wiesenweg", "Bergstraße", "Hauptstraße", "Eichendorffstraße", "Goethestraße", "Am Sportplatz"];
const ORTE = [["12345", "Musterstadt"], ["12345", "Musterstadt"], ["12347", "Musterstadt-Nord"], ["12350", "Beispielhausen"], ["12355", "Neudorf"]];
const AERZTE = ["Dr. med. R. Hansen (Allgemeinmedizin)", "Dr. med. S. Petersen (Orthopädie)", "Dr. med. A. Yilmaz (Allgemeinmedizin)", "Dr. med. C. Lindner (Neurologie)", "Dr. med. T. Brückner (Orthopädie)", "Dr. med. E. Novak (Chirurgie)", "Dr. med. M. Fuchs (Innere Medizin)"];

const pad = (n: number, l = 2) => String(n).padStart(l, "0");

export interface DemoDaten {
  patienten: Patient[];
  verordnungen: Verordnung[];
  termine: Termin[];
  zuzahlungen: ZuzahlungZahlung[];
  sammelabrechnungen: Sammelabrechnung[];
  rechnungen: Rechnung[];
  kennzahlen: WochenKennzahl[];
}

/** Feiertage/geschlossene Tage im Kalenderzeitraum */
export function istGeschlossen(d: Date): "geschlossen" | "halbtags" | null {
  const md = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  if (d.getDay() === 0 || d.getDay() === 6) return "geschlossen";
  if (["12-25", "12-26", "01-01"].includes(md)) return "geschlossen";
  if (["12-24", "12-31"].includes(md)) return "halbtags";
  return null;
}

export function generateDemoDaten(): DemoDaten {
  const r = rng(20261216);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const heute = startOfDay(new Date());
  const jetzt = new Date();
  const d = (offset: number) => isoDay(addDays(heute, offset));
  const jahr = heute.getFullYear();

  const gkv = KOSTENTRAEGER.filter((k) => k.typ === "GKV");
  const pkv = KOSTENTRAEGER.filter((k) => k.typ === "PKV");

  // ---------- Patienten (60: 45 GKV, 12 privat (8 PKV + 4 Beihilfe), 3 Selbstzahler)
  const patienten: Patient[] = [];
  const usedNames = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const versicherung: Versicherungsart = i < 45 ? "GKV" : i < 53 ? "PKV" : i < 57 ? "Beihilfe" : "Selbstzahler";
    const weiblich = r() < 0.56;
    let vorname = "", nachname = "";
    do {
      vorname = pick(weiblich ? VORNAMEN_W : VORNAMEN_M);
      nachname = pick(NACHNAMEN);
    } while (usedNames.has(vorname + nachname));
    usedNames.add(vorname + nachname);
    const alterJ = 19 + Math.floor(r() * 64);
    const geb = new Date(jahr - alterJ, Math.floor(r() * 12), 1 + Math.floor(r() * 28));
    const [plz, ort] = pick(ORTE);
    const kt = versicherung === "GKV" ? pick(gkv) : versicherung === "PKV" ? pick(pkv) : versicherung === "Beihilfe" ? KOSTENTRAEGER[10] : undefined;
    const befreit = versicherung === "GKV" && r() < 0.16;
    const angelegt = addDays(heute, -Math.floor(30 + r() * 900));
    const smsJa = r() < 0.78;
    patienten.push({
      id: `p${i + 1}`,
      nr: `P-${10001 + i * 7}`,
      anrede: weiblich ? "Frau" : "Herr",
      vorname, nachname,
      geburtsdatum: isoDay(geb),
      strasse: `${pick(STRASSEN)} ${1 + Math.floor(r() * 80)}`,
      plz, ort,
      telefon: `0${150 + Math.floor(r() * 30)} ${1000000 + Math.floor(r() * 8999999)}`,
      email: r() < 0.7 ? `${vorname.toLowerCase().replace(/[^a-z]/g, "")}.${nachname.toLowerCase().replace("ü", "ue").replace("ö", "oe").replace("ä", "ae").replace("ß", "ss")}@example.de` : undefined,
      versicherung,
      kostentraegerId: kt?.id,
      versichertenNr: kt ? (versicherung === "GKV" ? `${String.fromCharCode(65 + Math.floor(r() * 26))}${100000000 + Math.floor(r() * 899999999)}` : `PV-${200000 + Math.floor(r() * 700000)}`) : undefined,
      zuzahlungsbefreit: befreit,
      befreitBis: befreit ? `${jahr}-12-31` : undefined,
      hausarzt: pick(AERZTE),
      einwilligungen: {
        dsgvo: { erteilt: true, datum: isoDay(angelegt) },
        sms: smsJa ? { erteilt: true, datum: isoDay(angelegt) } : { erteilt: false },
        email: r() < 0.5 ? { erteilt: true, datum: isoDay(angelegt) } : { erteilt: false },
      },
      angelegtAm: isoDay(angelegt),
    });
  }

  // ---------- Verordnungen (45)
  // Status-Plan: 7 neu, 22 in Behandlung, 8 abgeschlossen, 8 abgerechnet. 38 GKV, 7 privat.
  const statusPlan: VerordnungStatus[] = [
    ...Array(7).fill("neu"), ...Array(22).fill("in Behandlung"), ...Array(8).fill("abgeschlossen"), ...Array(8).fill("abgerechnet"),
  ];
  // GKV-Patienten 1..38 bekommen je eine VO, private Patienten 46..52 je eine
  const voPatienten = [...patienten.slice(0, 38), ...patienten.slice(45, 52)];
  // Reihenfolge mischen, damit private VOs in verschiedenen Status landen
  const order = voPatienten.map((p, i) => ({ p, k: (i * 37) % 45 })).sort((a, b) => a.k - b.k).map((x) => x.p);
  const heilmittelFuer = (g: Diagnosegruppe): HeilmittelCode => {
    if (g === "ZN") return "KG-ZNS";
    if (g === "LY") return r() < 0.5 ? "MLD30" : "MLD45";
    if (g === "WS" || g === "EX") return r() < 0.35 ? "MT" : r() < 0.25 ? "KG-Gerät" : "KG";
    return "KG";
  };
  const verordnungen: Verordnung[] = order.map((p, i) => {
    const status = statusPlan[i];
    const icd = pick(ICD10);
    const hm = heilmittelFuer(icd.gruppe);
    const einheiten = icd.gruppe === "ZN" || icd.gruppe === "LY" ? 10 : r() < 0.25 ? 10 : 6;
    let ausgestellt: number; // Tage-Offset
    let hist = 0;
    switch (status) {
      case "neu": ausgestellt = -Math.floor(2 + r() * 12); break;
      case "in Behandlung": ausgestellt = -Math.floor(12 + r() * 26); hist = 1 + Math.floor(r() * Math.max(1, einheiten / 2 - 1)); break;
      case "abgeschlossen": ausgestellt = -Math.floor(35 + r() * 20); hist = einheiten - 2; break;
      default: ausgestellt = -Math.floor(70 + r() * 40); hist = einheiten;
    }
    const kt = p.kostentraegerId;
    return {
      id: `v${i + 1}`,
      nr: `VO-${jahr}-${pad(301 + i * 3, 4)}`,
      patientId: p.id,
      kostentraegerId: kt,
      ausstellungsdatum: d(ausgestellt),
      arzt: p.hausarzt ?? pick(AERZTE),
      lanr: `${100000000 + Math.floor(r() * 899999999)}`,
      icd10: icd.code,
      icd10Text: icd.text,
      diagnosegruppe: icd.gruppe,
      leitsymptomatik: (["a", "b", "c"] as Leitsymptomatik[])[Math.floor(r() * 3)],
      heilmittel: hm,
      ergaenzendesHeilmittel: hm === "KG" && r() < 0.2 ? "WT" : undefined,
      einheiten,
      frequenz: einheiten === 10 ? "2x wöchentlich" : pick(FREQUENZEN.slice(1, 4)),
      doppelbehandlung: hm === "KG" && r() < 0.08,
      hausbesuch: false,
      blanko: false,
      dringlich: false,
      therapiebericht: r() < 0.3,
      status,
      einheitenHistorisch: hist,
      angelegtAm: d(ausgestellt + 2),
    } satisfies Verordnung;
  });

  // Gezielte Fälle für die Demo:
  const neuVos = verordnungen.filter((v) => v.status === "neu");
  // 1) Frist läuft in wenigen Tagen ab (28-Tage-Frist)
  neuVos[0].ausstellungsdatum = d(-25); neuVos[0].angelegtAm = d(-23);
  neuVos[1].ausstellungsdatum = d(-23); neuVos[1].angelegtAm = d(-21);
  // 2) Frist bereits überschritten
  neuVos[2].ausstellungsdatum = d(-31); neuVos[2].angelegtAm = d(-29);
  // 3) Pflichtangabe fehlt (Leitsymptomatik)
  neuVos[3].leitsymptomatik = undefined;
  // 4) Hausbesuch
  const ib = verordnungen.filter((v) => v.status === "in Behandlung");
  ib[3].hausbesuch = true;
  // 5) Einheiten fast/ganz verbraucht
  ib[5].einheitenHistorisch = ib[5].einheiten - 1;
  ib[6].einheiten = 10; ib[6].einheitenHistorisch = 4; // ergibt ca. "6 von 10"
  // 6) Blankoverordnung
  ib[8].blanko = true; ib[8].frequenz = "nach therapeutischem Ermessen";

  // ---------- Termine: aktuelle + nächste Woche
  const termine: Termin[] = [];
  const woche0 = startOfWeek(heute);
  const tage: Date[] = [];
  for (let i = 0; i < 12; i++) {
    const t = addDays(woche0, i);
    if (istGeschlossen(t) !== "geschlossen") tage.push(t);
  }
  // Belegung: therapeutId -> day -> Set of slot index (30-Min-Raster)
  const belegt = new Map<string, Set<number>>();
  const slotKey = (tid: string, tag: Date) => `${tid}_${isoDay(tag)}`;
  const tryBook = (tid: string, tag: Date, dauer: number, prefHour?: number): Date | null => {
    const s = SCHICHTEN[tid];
    const halb = istGeschlossen(tag) === "halbtags";
    const bis = halb ? Math.min(12, tag.getDay() === 5 ? s.freitagBis : s.bis) : tag.getDay() === 5 ? s.freitagBis : s.bis;
    const von = s.von;
    if (bis <= von) return null;
    const slots = dauer / 30;
    const set = belegt.get(slotKey(tid, tag)) ?? new Set<number>();
    const total = Math.floor((bis - von) * 2);
    const start0 = prefHour !== undefined ? Math.max(0, Math.min(total - slots, Math.round((prefHour - von) * 2))) : Math.floor(r() * total);
    for (let k = 0; k < total; k++) {
      const idx = (start0 + k) % total;
      if (idx + slots > total) continue;
      let frei = true;
      for (let j = 0; j < slots; j++) if (set.has(idx + j)) frei = false;
      if (!frei) continue;
      for (let j = 0; j < slots; j++) set.add(idx + j);
      belegt.set(slotKey(tid, tag), set);
      const start = new Date(tag);
      const mins = von * 60 + idx * 30;
      start.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
      return start;
    }
    return null;
  };
  const therapeutFuer = (hm: HeilmittelCode | undefined, seed: number) => {
    if (hm === "KG-ZNS") return "t2";
    if (hm === "MLD30" || hm === "MLD45") return seed % 2 ? "t1" : "t3";
    if (hm === "KG-Gerät") return seed % 2 ? "t4" : "t2";
    if (hm === "MT") return seed % 2 ? "t1" : "t4";
    return THERAPEUTEN[seed % 4].id;
  };
  let tid = 1;
  const pushTermin = (p: Patient, therapeutId: string, start: Date, dauer: number, heilmittel: Termin["heilmittel"], vo?: Verordnung, forceErledigt = false) => {
    const vergangen = start.getTime() + dauer * 60000 < jetzt.getTime();
    let status: Termin["status"];
    const x = r();
    if (vergangen && forceErledigt) status = "erledigt";
    else if (vergangen) status = x < 0.045 ? "no-show" : x < 0.09 ? "abgesagt" : "erledigt";
    else status = x < 0.03 ? "abgesagt" : x < 0.72 ? "bestätigt" : "offen";
    const t: Termin = {
      id: `tm${tid++}`,
      patientId: p.id,
      therapeutId,
      raumId: vo?.hausbesuch ? "hb" : SCHICHTEN[therapeutId].raumId,
      verordnungId: vo?.id,
      start: isoLocal(start),
      dauerMin: dauer,
      heilmittel,
      status,
    };
    if (status === "erledigt" && (forceErledigt || r() < 0.85)) {
      const sv = 3 + Math.floor(r() * 5);
      t.doku = {
        notiz: pick(["Gut mitgearbeitet, Übungen zu Hause regelmäßig durchgeführt.", "Leichte Besserung seit letzter Einheit.", "Belastbarkeit gesteigert, Heimprogramm angepasst.", "Schmerzen nach Belastung am Wochenende verstärkt.", "Beweglichkeit deutlich verbessert."]),
        befund: pick(["ROM Flexion verbessert, endgradig schmerzhaft.", "Muskulärer Hypertonus paravertebral reduziert.", "Gangbild sicherer, Standbeinphase verlängert.", "Ödem rückläufig, Umfangsmessung −1,5 cm.", "Kraftwert Quadrizeps 4/5."]),
        schmerzVorher: sv,
        schmerzNachher: Math.max(0, sv - 1 - Math.floor(r() * 2)),
        massnahmen: heilmittel === "MT" ? "Gelenkmobilisation, Traktion" : heilmittel === "MLD30" || heilmittel === "MLD45" ? "Lymphdrainage, Kompressionsversorgung kontrolliert" : "Aktive Übungen, Stabilisation, Heimprogramm",
        bestaetigtAm: isoLocal(new Date(start.getTime() + dauer * 60000)),
        dokumentiertVon: therapeutId,
      };
    }
    if (!vergangen && status !== "abgesagt" && p.einwilligungen.sms.erteilt && start.getTime() - jetzt.getTime() < 2 * 86400000 && r() < 0.6) {
      t.smsGesendetAm = isoLocal(addDays(start, -1));
    }
    termine.push(t);
  };

  // Termine je laufender Verordnung nach Frequenz
  ib.forEach((vo, i) => {
    const p = patienten.find((x) => x.id === vo.patientId)!;
    const th = therapeutFuer(vo.heilmittel, i);
    const dauer = (vo.doppelbehandlung ? 2 : 1) * (HEILMITTEL_DAUER[vo.heilmittel ?? "KG"] ?? 30);
    const proWoche = vo.frequenz.startsWith("2–3") || vo.einheiten === 10 ? 3 : 2;
    const rest = vo.einheiten - vo.einheitenHistorisch;
    const anzahl = vo === ib[5] ? 2 : Math.min(rest, proWoche * 2);
    const pref = 8 + (i % 9);
    const dayPattern = proWoche === 1 ? [1] : proWoche === 2 ? [0, 3] : [0, 2, 4];
    let n = 0;
    for (let w = 0; w < 2 && n < anzahl; w++) {
      for (const dp of dayPattern) {
        if (n >= anzahl) break;
        const tag = addDays(woche0, w * 7 + dp + (i % 2));
        if (istGeschlossen(tag) === "geschlossen") continue;
        const start = tryBook(th, tag, dauer, pref);
        if (start) { pushTermin(p, th, start, dauer, vo.heilmittel ?? "KG", vo); n++; }
      }
    }
  });
  // Private / Selbstzahler ohne laufende VO: wöchentliche Termine
  patienten.slice(52).forEach((p, i) => {
    const th = THERAPEUTEN[i % 4].id;
    for (let w = 0; w < 2; w++) {
      for (const off of [0, 2]) {
        const tag = addDays(woche0, w * 7 + ((i + off) % 5));
        if (istGeschlossen(tag) === "geschlossen") continue;
        const start = tryBook(th, tag, 30, 9 + (i % 7));
        if (start) pushTermin(p, th, start, 30, "Privat");
      }
    }
  });
  // Abgeschlossene VOs: letzte zwei Einheiten Anfang dieser Woche
  const vergTage = tage.filter((t) => t.getTime() < heute.getTime());
  verordnungen.filter((v) => v.status === "abgeschlossen").forEach((vo, i) => {
    const p = patienten.find((x) => x.id === vo.patientId)!;
    const th = therapeutFuer(vo.heilmittel, i);
    const dauer = HEILMITTEL_DAUER[vo.heilmittel ?? "KG"] ?? 30;
    let n = 0;
    for (const tag of [addDays(woche0, -7 + (i % 5)), ...vergTage.slice(i % 2)]) {
      if (n >= 2) break;
      if (istGeschlossen(tag) === "geschlossen") continue;
      const start = tryBook(th, tag, dauer, 8 + (i % 8));
      if (start) { pushTermin(p, th, start, dauer, vo.heilmittel ?? "KG", vo, true); n++; }
    }
    vo.einheitenHistorisch = vo.einheiten - n;
  });
  // Erstbefund für einige neue VOs (nächste Woche)
  neuVos.slice(4, 7).forEach((vo, i) => {
    const p = patienten.find((x) => x.id === vo.patientId)!;
    const th = therapeutFuer(vo.heilmittel, i + 1);
    const tag = addDays(woche0, 7 + i + 1);
    const start = tryBook(th, tag, 30, 10 + i);
    if (start) pushTermin(p, th, start, 30, vo.heilmittel ?? "KG", vo);
  });
  // Weitere laufende Behandlungen (Folgepatienten derselben VOs mit höherer Frequenz) füllen den Kalender realistisch
  ib.slice(0, 14).forEach((vo, i) => {
    const p = patienten.find((x) => x.id === vo.patientId)!;
    const th = therapeutFuer(vo.heilmittel, i);
    const used = termine.filter((t) => t.verordnungId === vo.id && t.status !== "abgesagt").length;
    if (vo.einheitenHistorisch + used >= vo.einheiten || vo === ib[5]) return;
    const tag = addDays(woche0, 2 + (i % 2) * 7);
    if (istGeschlossen(tag) === "geschlossen") return;
    const dauer = HEILMITTEL_DAUER[vo.heilmittel ?? "KG"] ?? 30;
    const start = tryBook(th, tag, dauer, 14 - (i % 5));
    if (start) pushTermin(p, th, start, dauer, vo.heilmittel ?? "KG", vo);
  });
  termine.sort((a, b) => a.start.localeCompare(b.start));
  // Behandlungsbeginn für neue VOs mit Termin: Status bleibt "neu" bis zur ersten Doku.

  // ---------- Sammelabrechnungen (abgerechnete GKV-VOs)
  const abgerechnet = verordnungen.filter((v) => v.status === "abgerechnet");
  const abgGkv = abgerechnet.filter((v) => KOSTENTRAEGER.find((k) => k.id === v.kostentraegerId)?.typ === "GKV");
  const sammel: Sammelabrechnung[] = [];
  const mkSammel = (id: string, nr: string, vos: Verordnung[], erstellt: number, status: Sammelabrechnung["status"]) => {
    let brutto = 0, zz = 0;
    vos.forEach((v) => {
      const p = patienten.find((x) => x.id === v.patientId)!;
      brutto += behandlungsKosten(v);
      zz += zuzahlungBetrag(v, p);
      v.sammelabrechnungId = id;
    });
    sammel.push({
      id, nr, erstelltAm: d(erstellt), status,
      uebermitteltAm: d(erstellt + 1),
      bezahltAm: status === "bezahlt" ? d(erstellt + 22) : undefined,
      verordnungIds: vos.map((v) => v.id),
      summeBrutto: brutto, summeZuzahlung: zz, summeNetto: brutto - zz,
    });
  };
  const half = Math.ceil(abgGkv.length / 2);
  mkSammel("s1", `SA-${jahr}-0${heute.getMonth() - 1 > 0 ? heute.getMonth() - 1 : 10}`, abgGkv.slice(0, half), -48, "bezahlt");
  mkSammel("s2", `SA-${jahr}-${pad(heute.getMonth())}`, abgGkv.slice(half), -17, "übermittelt");

  // ---------- Zuzahlungen
  const zuzahlungen: ZuzahlungZahlung[] = [];
  let qnr = 401;
  verordnungen.forEach((v, i) => {
    const p = patienten.find((x) => x.id === v.patientId)!;
    if (p.versicherung !== "GKV" || p.zuzahlungsbefreit) return;
    const bezahlt =
      v.status === "abgerechnet" || (v.status === "abgeschlossen" && i % 3 !== 0) || (v.status === "in Behandlung" && i % 2 === 0);
    if (bezahlt) {
      zuzahlungen.push({
        verordnungId: v.id,
        bezahltAm: v.status === "in Behandlung" ? d(-Math.floor(1 + r() * 10)) : d(-Math.floor(30 + r() * 30)),
        zahlart: r() < 0.55 ? "EC-Karte" : r() < 0.7 ? "bar" : "Überweisung",
        quittungNr: `Q-${jahr}-${pad(qnr++, 4)}`,
      });
    }
  });

  // ---------- Rechnungen (privat / Selbstzahler)
  const rechnungen: Rechnung[] = [];
  let rnr = 211;
  const privPat = patienten.slice(45);
  privPat.forEach((p, i) => {
    const vo = verordnungen.find((v) => v.patientId === p.id);
    const hmCode = vo?.heilmittel ?? "KG";
    const pr = PREISE.find((x) => x.code === hmCode)!;
    const anz = vo ? vo.einheiten : 4;
    const make = (datumOff: number, status: Rechnung["status"], mahn: Rechnung["mahnstufe"]) => {
      rechnungen.push({
        id: `re${rnr}`,
        nr: `RE-${jahr}-${pad(rnr++, 4)}`,
        patientId: p.id,
        datum: d(datumOff),
        faelligAm: d(datumOff + 14),
        positionen: [
          { bezeichnung: `${pr.bezeichnung} (${pr.dauer})`, anzahl: anz, einzelpreis: p.versicherung === "Selbstzahler" ? pr.privat : pr.privat },
          ...(i % 3 === 0 ? [{ bezeichnung: "Befunderhebung / Erstbefund", anzahl: 1, einzelpreis: 28 }] : []),
        ],
        status,
        mahnstufe: mahn,
        bezahltAm: status === "bezahlt" ? d(datumOff + 9) : undefined,
        verordnungId: vo?.id,
      });
    };
    if (i % 5 === 0) make(-62, "gemahnt", i % 2 ? 2 : 1);
    else if (i % 5 === 1) make(-35, "gemahnt", 1);
    else if (i % 5 === 2) make(-6, "offen", 0);
    else make(-40, "bezahlt", 0);
    if (i % 4 === 0) make(-95, "bezahlt", 0);
  });
  // eine Rechnung in Mahnstufe 3
  const m3 = rechnungen.find((x) => x.status === "gemahnt" && x.mahnstufe === 2);
  if (m3) { m3.mahnstufe = 3; m3.datum = d(-88); m3.faelligAm = d(-74); }

  // ---------- Kennzahlen: 16 Wochen Historie vor der aktuellen Woche
  const kennzahlen: WochenKennzahl[] = [];
  const kr = rng(777);
  for (let w = 16; w >= 1; w--) {
    const start = addDays(woche0, -7 * w);
    const ferien = [52, 1].includes(w) ? 0.75 : 1;
    const saison = 1 + 0.05 * Math.sin(w / 3);
    const gk = Math.round((5900 + kr() * 900) * saison * ferien);
    const pr = Math.round((1700 + kr() * 500) * saison * ferien);
    const se = Math.round((220 + kr() * 160) * ferien);
    const termineW = Math.round((gk + pr + se) / 40);
    const belegtStd: Record<string, number> = {};
    const kapazitaetStd: Record<string, number> = {};
    THERAPEUTEN.forEach((t, i) => {
      const kap = { t1: 28, t2: 39, t3: 24, t4: 39 }[t.id]!;
      kapazitaetStd[t.id] = kap;
      belegtStd[t.id] = Math.round(kap * (0.74 + kr() * 0.18 - (i === 2 ? 0.06 : 0)) * ferien * 10) / 10;
    });
    const dg = { WS: 0, EX: 0, CS: 0, ZN: 0, PN: 0, AT: 0, LY: 0 } as Record<Diagnosegruppe, number>;
    const verteilung: [Diagnosegruppe, number][] = [["WS", 0.36], ["EX", 0.33], ["ZN", 0.1], ["LY", 0.09], ["CS", 0.05], ["PN", 0.04], ["AT", 0.03]];
    verteilung.forEach(([k, a]) => (dg[k] = Math.round(termineW * a * (0.85 + kr() * 0.3))));
    kennzahlen.push({
      wocheStart: isoDay(start),
      umsatzGkv: gk, umsatzPrivat: pr, umsatzSelbst: se,
      absetzungen: Math.round(gk * (0.008 + kr() * 0.017)),
      termine: termineW,
      noShows: Math.round(termineW * (0.03 + kr() * 0.03)),
      absagen: Math.round(termineW * (0.04 + kr() * 0.04)),
      belegtStd, kapazitaetStd, diagnosegruppen: dg,
    });
  }

  return { patienten, verordnungen, termine, zuzahlungen, sammelabrechnungen: sammel, rechnungen, kennzahlen };
}
