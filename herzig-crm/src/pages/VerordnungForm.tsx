import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, Field, PageHeader, PruefListe } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/store/AppStore";
import { DIAGNOSEGRUPPEN, FREQUENZEN, ICD10, KOSTENTRAEGER, LEITSYMPTOMATIK, PREISE, preis } from "@/data/stammdaten";
import type { Diagnosegruppe, HeilmittelCode, Leitsymptomatik, Verordnung, VerordnungStatus } from "@/data/types";
import { behandlungsKosten, fristEnde, preisProEinheit, pruefeVerordnung, zuzahlungBetrag, type PruefErgebnis } from "@/lib/rules";
import { datum, eur, isoDay } from "@/lib/format";

const BLANKO_FREQ = "nach therapeutischem Ermessen";
const FREI = "__frei";
const KEINE = "__keine";
const STATI: VerordnungStatus[] = ["neu", "in Behandlung", "abgeschlossen", "abgerechnet"];
const HAUPT_HEILMITTEL = PREISE.filter((p) => p.code !== "WT");

/** Reihenfolge der Felder im Formular – für den Fokus auf das erste fehlerhafte Feld */
const FELD_REIHE = ["patient", "kostentraeger", "ausstellungsdatum", "arzt", "icd10", "diagnosegruppe", "leitsymptomatik", "heilmittel", "einheiten", "frequenz"];
const FELD_LABEL: Record<string, string> = {
  patient: "Patient", kostentraeger: "Kostenträger", ausstellungsdatum: "Ausstellungsdatum", arzt: "Verordnender Arzt", icd10: "ICD-10-Code",
  diagnosegruppe: "Diagnosegruppe", leitsymptomatik: "Leitsymptomatik", heilmittel: "Heilmittel", einheiten: "Anzahl Einheiten", frequenz: "Therapiefrequenz",
};

interface Form {
  patientId: string; kostentraegerId: string; ausstellungsdatum: string; arzt: string; lanr: string;
  icd10: string; icdFrei: boolean; icd10Text: string; diagnosegruppe: string; leitsymptomatik: string; leitsymptomatikText: string;
  heilmittel: string; ergaenzendesHeilmittel: string; einheiten: string; frequenz: string;
  doppelbehandlung: boolean; hausbesuch: boolean; blanko: boolean; dringlich: boolean; therapiebericht: boolean; status: VerordnungStatus;
}

export default function VerordnungForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { patienten, termine, verordnung, patient, addVerordnung, updateVerordnung } = useStore();
  const bestehend = id ? verordnung(id) : undefined;
  const bearbeiten = !!id;

  const [form, setForm] = useState<Form>(() => {
    const v = bestehend;
    if (v) {
      return {
        patientId: v.patientId, kostentraegerId: v.kostentraegerId ?? "", ausstellungsdatum: v.ausstellungsdatum, arzt: v.arzt, lanr: v.lanr ?? "",
        icd10: v.icd10, icdFrei: !ICD10.some((i) => i.code === v.icd10), icd10Text: v.icd10Text, diagnosegruppe: v.diagnosegruppe ?? "",
        leitsymptomatik: v.leitsymptomatik ?? "", leitsymptomatikText: v.leitsymptomatikText ?? "", heilmittel: v.heilmittel ?? "",
        ergaenzendesHeilmittel: v.ergaenzendesHeilmittel ?? "", einheiten: String(v.einheiten), frequenz: v.frequenz,
        doppelbehandlung: v.doppelbehandlung, hausbesuch: v.hausbesuch, blanko: v.blanko, dringlich: v.dringlich, therapiebericht: v.therapiebericht, status: v.status,
      };
    }
    const pid = params.get("patient") ?? "";
    const p = patienten.find((x) => x.id === pid);
    return {
      patientId: p ? p.id : "", kostentraegerId: p?.kostentraegerId ?? "", ausstellungsdatum: isoDay(new Date()), arzt: p?.hausarzt ?? "", lanr: "",
      icd10: "", icdFrei: false, icd10Text: "", diagnosegruppe: "", leitsymptomatik: "", leitsymptomatikText: "", heilmittel: "", ergaenzendesHeilmittel: "",
      einheiten: "10", frequenz: "", doppelbehandlung: false, hausbesuch: false, blanko: false, dringlich: false, therapiebericht: false, status: "neu",
    };
  });
  const [versucht, setVersucht] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const pat = patient(form.patientId || undefined);

  const vo: Partial<Verordnung> = useMemo(() => ({
    ...(bestehend ? { id: bestehend.id, einheitenHistorisch: bestehend.einheitenHistorisch } : {}),
    patientId: form.patientId,
    kostentraegerId: form.kostentraegerId || undefined,
    ausstellungsdatum: form.ausstellungsdatum,
    arzt: form.arzt.trim(),
    lanr: form.lanr.trim() || undefined,
    icd10: form.icd10.trim().toUpperCase(),
    icd10Text: form.icd10Text.trim(),
    diagnosegruppe: (form.diagnosegruppe || undefined) as Diagnosegruppe | undefined,
    leitsymptomatik: (form.leitsymptomatik || undefined) as Leitsymptomatik | undefined,
    leitsymptomatikText: form.leitsymptomatik === "x" ? form.leitsymptomatikText.trim() || undefined : undefined,
    heilmittel: (form.heilmittel || undefined) as HeilmittelCode | undefined,
    ergaenzendesHeilmittel: (form.ergaenzendesHeilmittel || undefined) as HeilmittelCode | undefined,
    einheiten: Number(form.einheiten) || 0,
    frequenz: form.frequenz,
    doppelbehandlung: form.doppelbehandlung, hausbesuch: form.hausbesuch, blanko: form.blanko, dringlich: form.dringlich,
    therapiebericht: form.therapiebericht, status: form.status,
  }), [form, bestehend]);

  const pruef: PruefErgebnis[] = useMemo(() => {
    const res = pruefeVerordnung(vo, pat, termine);
    if (!form.patientId) res.unshift({ level: "fehler", feld: undefined, text: "Pflichtangabe fehlt: Patient" });
    return res;
  }, [vo, pat, termine, form.patientId]);

  const fehler = (feld: string): string | undefined => {
    if (!versucht) return undefined;
    if (feld === "patient") return form.patientId ? undefined : "Bitte Patient auswählen.";
    return pruef.find((p) => p.level === "fehler" && p.feld === feld)?.text;
  };
  const fehlerFelder = () => {
    const set = new Set<string>();
    if (!form.patientId) set.add("patient");
    pruef.forEach((p) => { if (p.level === "fehler" && p.feld) set.add(p.feld); });
    return FELD_REIHE.filter((f) => set.has(f)).concat([...set].filter((f) => !FELD_REIHE.includes(f)));
  };

  if (bearbeiten && !bestehend) {
    return <EmptyState title="Verordnung nicht gefunden" text="Die Verordnung existiert nicht (mehr). Eventuell wurde die Demo zurückgesetzt." action={<Button onClick={() => navigate("/verordnungen")}>Zur Verordnungsliste</Button>} />;
  }

  const onPatient = (pid: string) => {
    const p = patient(pid);
    setForm((f) => ({ ...f, patientId: pid, kostentraegerId: p?.kostentraegerId ?? "", arzt: f.arzt || p?.hausarzt || "" }));
  };
  const onIcd = (val: string) => {
    if (val === FREI) { setForm((f) => ({ ...f, icdFrei: true, icd10: "", icd10Text: "" })); return; }
    const e = ICD10.find((i) => i.code === val);
    setForm((f) => ({ ...f, icdFrei: false, icd10: val, icd10Text: e?.text ?? f.icd10Text, diagnosegruppe: e?.gruppe ?? f.diagnosegruppe }));
  };
  const onBlanko = (b: boolean) => setForm((f) => ({ ...f, blanko: b, frequenz: b ? BLANKO_FREQ : f.frequenz === BLANKO_FREQ ? "" : f.frequenz }));

  const speichern = (e: React.FormEvent) => {
    e.preventDefault();
    setVersucht(true);
    const felder = fehlerFelder();
    if (felder.length) {
      const namen = felder.map((f) => FELD_LABEL[f] ?? f);
      toast.error(`Bitte Pflichtangaben ergänzen: ${namen.join(", ")}`);
      const el = document.getElementById(`f-${felder[0]}`);
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      el?.focus({ preventScroll: true });
      return;
    }
    const daten = {
      patientId: form.patientId,
      kostentraegerId: vo.kostentraegerId,
      ausstellungsdatum: form.ausstellungsdatum,
      arzt: vo.arzt as string,
      lanr: vo.lanr,
      icd10: vo.icd10 as string,
      icd10Text: vo.icd10Text as string,
      diagnosegruppe: vo.diagnosegruppe,
      leitsymptomatik: vo.leitsymptomatik,
      leitsymptomatikText: vo.leitsymptomatikText,
      heilmittel: vo.heilmittel,
      ergaenzendesHeilmittel: vo.ergaenzendesHeilmittel,
      einheiten: vo.einheiten as number,
      frequenz: form.frequenz,
      doppelbehandlung: form.doppelbehandlung, hausbesuch: form.hausbesuch, blanko: form.blanko, dringlich: form.dringlich,
      therapiebericht: form.therapiebericht, status: form.status,
    };
    const warnungen = pruef.filter((p) => p.level === "warnung").length;
    const zusatz = warnungen ? ` (${warnungen} Warnung${warnungen > 1 ? "en" : ""} beachten)` : "";
    if (bestehend) {
      updateVerordnung(bestehend.id, daten);
      toast.success(`Verordnung ${bestehend.nr} gespeichert${zusatz}`);
      navigate(`/verordnungen/${bestehend.id}`);
    } else {
      const neu = addVerordnung(daten);
      toast.success(`Verordnung ${neu.nr} erfasst${zusatz}`);
      navigate(`/verordnungen/${neu.id}`);
    }
  };

  const sortiertePatienten = [...patienten].sort((a, b) => a.nachname.localeCompare(b.nachname, "de") || a.vorname.localeCompare(b.vorname, "de"));
  const kt = KOSTENTRAEGER.find((k) => k.id === form.kostentraegerId);
  const frequenzen = form.blanko || form.frequenz === BLANKO_FREQ ? [...FREQUENZEN, BLANKO_FREQ] : FREQUENZEN;
  const fertig = vo as Verordnung;
  const kosten = behandlungsKosten(fertig);
  const proEinheit = preisProEinheit(fertig);
  const zuz = zuzahlungBetrag(fertig, pat);
  const frist = form.ausstellungsdatum ? fristEnde(fertig) : undefined;
  const inv = (f: string) => (fehler(f) ? true : undefined);

  return (
    <form onSubmit={speichern} noValidate>
      <Link to={bestehend ? `/verordnungen/${bestehend.id}` : "/verordnungen"} className="mb-3 inline-flex items-center gap-1 text-[15px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />{bestehend ? bestehend.nr : "Verordnungen"}
      </Link>
      <PageHeader
        title={bestehend ? `Verordnung ${bestehend.nr} bearbeiten` : "Verordnung erfassen"}
        description="Pflichtfelder sind mit * markiert. Die automatische Prüfung rechts aktualisiert sich bei jeder Eingabe."
        actions={<>
          <Button type="button" variant="outline" onClick={() => navigate(bestehend ? `/verordnungen/${bestehend.id}` : "/verordnungen")}>Abbrechen</Button>
          <Button type="submit">{bestehend ? "Änderungen speichern" : "Verordnung speichern"}</Button>
        </>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-6">
          <Card className="p-6">
            <h2 className="mb-4 text-[17px] font-semibold">Patient und Kostenträger</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Patient" htmlFor="f-patient" required error={fehler("patient")} className="md:col-span-2">
                <Select value={form.patientId} onValueChange={onPatient} disabled={bearbeiten}>
                  <SelectTrigger id="f-patient" aria-invalid={inv("patient")}><SelectValue placeholder="Patient auswählen" /></SelectTrigger>
                  <SelectContent>
                    {sortiertePatienten.map((p) => <SelectItem key={p.id} value={p.id}>{p.nachname}, {p.vorname} ({p.nr}, {p.versicherung})</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Kostenträger" htmlFor="f-kostentraeger" required={!!pat && pat.versicherung !== "Selbstzahler"} error={fehler("kostentraeger")} hint={pat ? "Aus der Patientenakte übernommen, änderbar." : undefined}>
                <Select value={form.kostentraegerId || KEINE} onValueChange={(v) => set("kostentraegerId", v === KEINE ? "" : v)}>
                  <SelectTrigger id="f-kostentraeger" aria-invalid={inv("kostentraeger")}><SelectValue placeholder="Kostenträger wählen" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={KEINE}>Kein Kostenträger (Selbstzahler)</SelectItem>
                    {KOSTENTRAEGER.map((k) => <SelectItem key={k.id} value={k.id}>{k.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="IK-Nummer" htmlFor="f-ik">
                <Input id="f-ik" value={kt?.ik ?? ""} placeholder="–" readOnly tabIndex={-1} className="bg-muted/60" />
              </Field>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-[17px] font-semibold">Verordnung und Diagnose</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Ausstellungsdatum" htmlFor="f-ausstellungsdatum" required error={fehler("ausstellungsdatum")}>
                <Input id="f-ausstellungsdatum" type="date" value={form.ausstellungsdatum} onChange={(e) => set("ausstellungsdatum", e.target.value)} aria-invalid={inv("ausstellungsdatum")} />
              </Field>
              <div className="hidden md:block" />
              <Field label="Verordnender Arzt" htmlFor="f-arzt" required error={fehler("arzt")}>
                <Input id="f-arzt" value={form.arzt} onChange={(e) => set("arzt", e.target.value)} placeholder="z. B. Dr. med. Anna Beispiel" aria-invalid={inv("arzt")} />
              </Field>
              <Field label="LANR (optional)" htmlFor="f-lanr">
                <Input id="f-lanr" value={form.lanr} onChange={(e) => set("lanr", e.target.value)} placeholder="9-stellig" inputMode="numeric" />
              </Field>
              <Field label="ICD-10-Code" htmlFor="f-icd10" required error={fehler("icd10")}>
                <Select value={form.icdFrei ? FREI : form.icd10} onValueChange={onIcd}>
                  <SelectTrigger id="f-icd10" aria-invalid={inv("icd10")}><SelectValue placeholder="Code auswählen" /></SelectTrigger>
                  <SelectContent>
                    {ICD10.map((i) => <SelectItem key={i.code} value={i.code}>{i.code} – {i.text}</SelectItem>)}
                    <SelectItem value={FREI}>Anderer Code (Freitext)</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              {form.icdFrei ? (
                <Field label="ICD-10-Code (Freitext)" htmlFor="f-icd10-frei" hint="Format: Buchstabe, zwei Ziffern, optional Punkt und Ziffern">
                  <Input id="f-icd10-frei" value={form.icd10} onChange={(e) => set("icd10", e.target.value.toUpperCase())} placeholder="z. B. M54.5" aria-invalid={inv("icd10")} />
                </Field>
              ) : <div className="hidden md:block" />}
              <Field label="Diagnosetext" htmlFor="f-icd10text" className="md:col-span-2">
                <Input id="f-icd10text" value={form.icd10Text} onChange={(e) => set("icd10Text", e.target.value)} placeholder="Klartext zur Diagnose" />
              </Field>
              <Field label="Diagnosegruppe" htmlFor="f-diagnosegruppe" required error={fehler("diagnosegruppe")} hint="Wird beim Wählen des ICD-10-Codes vorgeschlagen.">
                <Select value={form.diagnosegruppe} onValueChange={(v) => set("diagnosegruppe", v)}>
                  <SelectTrigger id="f-diagnosegruppe" aria-invalid={inv("diagnosegruppe")}><SelectValue placeholder="Gruppe auswählen" /></SelectTrigger>
                  <SelectContent>{DIAGNOSEGRUPPEN.map((d) => <SelectItem key={d.code} value={d.code}>{d.code} – {d.text}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Leitsymptomatik" htmlFor="f-leitsymptomatik" required error={fehler("leitsymptomatik")}>
                <Select value={form.leitsymptomatik} onValueChange={(v) => set("leitsymptomatik", v)}>
                  <SelectTrigger id="f-leitsymptomatik" aria-invalid={inv("leitsymptomatik")}><SelectValue placeholder="Leitsymptomatik wählen" /></SelectTrigger>
                  <SelectContent>{Object.entries(LEITSYMPTOMATIK).map(([k, t]) => <SelectItem key={k} value={k}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              {form.leitsymptomatik === "x" && (
                <Field label="Patientenindividuelle Leitsymptomatik" htmlFor="f-leitsymptomatik-text" className="md:col-span-2">
                  <Input id="f-leitsymptomatik-text" value={form.leitsymptomatikText} onChange={(e) => set("leitsymptomatikText", e.target.value)} placeholder="Beschreibung laut Verordnung" />
                </Field>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-[17px] font-semibold">Heilmittel und Frequenz</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Heilmittel" htmlFor="f-heilmittel" required error={fehler("heilmittel")}>
                <Select value={form.heilmittel} onValueChange={(v) => set("heilmittel", v)}>
                  <SelectTrigger id="f-heilmittel" aria-invalid={inv("heilmittel")}><SelectValue placeholder="Heilmittel wählen" /></SelectTrigger>
                  <SelectContent>{HAUPT_HEILMITTEL.map((p) => <SelectItem key={p.code} value={p.code}>{p.code} – {p.bezeichnung}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Ergänzendes Heilmittel (optional)" htmlFor="f-ergaenzend">
                <Select value={form.ergaenzendesHeilmittel || KEINE} onValueChange={(v) => set("ergaenzendesHeilmittel", v === KEINE ? "" : v)}>
                  <SelectTrigger id="f-ergaenzend"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={KEINE}>Keines</SelectItem>
                    <SelectItem value="WT">WT – Wärmetherapie</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Anzahl Einheiten" htmlFor="f-einheiten" required error={fehler("einheiten")}>
                <Input id="f-einheiten" type="number" min={1} max={60} value={form.einheiten} onChange={(e) => set("einheiten", e.target.value)} aria-invalid={inv("einheiten")} />
              </Field>
              <Field label="Therapiefrequenz" htmlFor="f-frequenz" required error={fehler("frequenz")}>
                <Select value={form.frequenz} onValueChange={(v) => set("frequenz", v)} disabled={form.blanko}>
                  <SelectTrigger id="f-frequenz" aria-invalid={inv("frequenz")}><SelectValue placeholder="Frequenz wählen" /></SelectTrigger>
                  <SelectContent>{frequenzen.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            </div>

            <div className="mt-6 grid gap-x-8 gap-y-3 md:grid-cols-2">
              {([
                ["doppelbehandlung", "Doppelbehandlung", (b: boolean) => set("doppelbehandlung", b), form.doppelbehandlung],
                ["hausbesuch", "Hausbesuch", (b: boolean) => set("hausbesuch", b), form.hausbesuch],
                ["blanko", "Blankoverordnung", onBlanko, form.blanko],
                ["dringlich", "Dringlicher Behandlungsbedarf (innerhalb 14 Tagen)", (b: boolean) => set("dringlich", b), form.dringlich],
                ["therapiebericht", "Therapiebericht angefordert", (b: boolean) => set("therapiebericht", b), form.therapiebericht],
              ] as [string, string, (b: boolean) => void, boolean][]).map(([key, label, fn, val]) => (
                <div key={key} className="flex items-center justify-between gap-4 rounded-md bg-muted/50 px-3 py-2.5">
                  <Label htmlFor={`f-${key}`} className="cursor-pointer text-[15px] font-normal">{label}</Label>
                  <Switch id={`f-${key}`} checked={val} onCheckedChange={fn} />
                </div>
              ))}
            </div>

            <div className="mt-6 max-w-xs">
              <Field label="Status" htmlFor="f-status">
                <Select value={form.status} onValueChange={(v) => set("status", v as VerordnungStatus)}>
                  <SelectTrigger id="f-status"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATI.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            </div>
          </Card>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-20 lg:self-start" aria-label="Automatische Prüfung und Kostenvorschau">
          <Card className="p-6">
            <h2 className="mb-3 text-[17px] font-semibold">Automatische Prüfung</h2>
            {pruef.length === 0 ? (
              <p className="text-[15px] text-ok">Keine Beanstandungen. Die Verordnung kann gespeichert werden.</p>
            ) : (
              <PruefListe items={[...pruef].sort((a, b) => ({ fehler: 0, warnung: 1, hinweis: 2 })[a.level] - ({ fehler: 0, warnung: 1, hinweis: 2 })[b.level])} />
            )}
            {frist && (
              <p className="mt-4 text-[15px]">Behandlungsbeginn spätestens am <span className="font-medium">{datum(frist)}</span>
                <span className="text-muted-foreground"> ({form.dringlich ? "14" : "28"} Tage nach Ausstellung)</span></p>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 text-[17px] font-semibold">Kostenvorschau</h2>
            {!form.heilmittel ? (
              <p className="text-[15px] text-muted-foreground">Heilmittel wählen, um die Kosten zu berechnen.</p>
            ) : (
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-[15px]">
                <dt className="text-muted-foreground">Preis je Einheit{form.ergaenzendesHeilmittel && preis(form.ergaenzendesHeilmittel as HeilmittelCode) ? " (inkl. ergänzendem Heilmittel)" : ""}</dt>
                <dd className="text-right tabular-nums">{eur(proEinheit)}</dd>
                <dt className="text-muted-foreground">Behandlungskosten ({vo.einheiten || 0} Einheiten)</dt>
                <dd className="text-right tabular-nums">{eur(kosten)}</dd>
                <dt className="font-medium">Zuzahlung Patient</dt>
                <dd className="text-right font-medium tabular-nums">{eur(zuz)}</dd>
              </dl>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              {!pat ? "Nach Auswahl des Patienten wird die Zuzahlung berechnet."
                : pat.versicherung !== "GKV" ? `Keine gesetzliche Zuzahlung (${pat.versicherung}).`
                : pat.zuzahlungsbefreit ? "Patient ist von der Zuzahlung befreit."
                : "10 % + 15,00 € je VO, Regel ab 01.01.2027"}
            </p>
          </Card>
        </aside>
      </div>
    </form>
  );
}
