import { useMemo, useState } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, Field, RechnungStatusBadge, VersicherungBadge } from "@/components/common";
import { PRAXIS, PREISE } from "@/data/stammdaten";
import type { HeilmittelCode, Rechnung } from "@/data/types";
import { addDays, datum, eur, isoDay, toDate } from "@/lib/format";
import { useStore } from "@/store/AppStore";
import { summeRechnung } from "./shared";

type Filter = "alle" | "offen" | "gemahnt" | "bezahlt";
const FILTER: { id: Filter; label: string }[] = [
  { id: "alle", label: "Alle" }, { id: "offen", label: "Offen" }, { id: "gemahnt", label: "Gemahnt" }, { id: "bezahlt", label: "Bezahlt" },
];

export default function PrivatTab() {
  const store = useStore();
  const [filter, setFilter] = useState<Filter>("alle");
  const [neu, setNeu] = useState(false);
  const [ansichtId, setAnsichtId] = useState<string | null>(null);

  const zeilen = useMemo(
    () => store.rechnungen.filter((r) => filter === "alle" || r.status === filter).sort((a, b) => b.datum.localeCompare(a.datum) || b.nr.localeCompare(a.nr)),
    [store.rechnungen, filter],
  );
  const ansicht = store.rechnungen.find((r) => r.id === ansichtId);

  const bezahlt = (r: Rechnung) => {
    store.updateRechnung(r.id, { status: "bezahlt", bezahltAm: isoDay(new Date()) });
    toast.success(`Rechnung ${r.nr} als bezahlt markiert`);
  };
  const link = (r: Rechnung) => {
    store.updateRechnung(r.id, { zahlungslinkGesendetAm: isoDay(new Date()) });
    toast.success(`Zahlungslink an ${store.patientName(r.patientId)} gesendet`, { description: "Patient kann per Karte oder SEPA-Lastschrift zahlen (Demo)" });
  };
  const mahnen = (r: Rechnung) => {
    store.mahnen(r.id);
    toast.success(`Mahnung für ${r.nr} erstellt`, { description: `Mahnstufe ${Math.min(3, r.mahnstufe + 1)}` });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md bg-muted p-1" role="group" aria-label="Statusfilter">
          {FILTER.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`rounded px-3 py-1.5 text-[15px] transition-colors ${filter === f.id ? "bg-card font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Button onClick={() => setNeu(true)}><Plus />Rechnung erstellen</Button>
      </div>

      <Card>
        <CardContent className="pt-4">
          {zeilen.length === 0 ? (
            <EmptyState title="Keine Rechnungen" text="Für diesen Filter gibt es keine Rechnungen." />
          ) : (
            <Table>
              <THead>
                <TR><TH>Nr</TH><TH>Datum</TH><TH>Patient</TH><TH>Versicherung</TH><TH className="text-right">Betrag</TH><TH>Fällig am</TH><TH>Status</TH><TH /></TR>
              </THead>
              <TBody>
                {zeilen.map((r) => {
                  const p = store.patient(r.patientId);
                  return (
                    <TR key={r.id} className="hover:bg-muted/50">
                      <TD className="font-medium">{r.nr}</TD>
                      <TD>{datum(r.datum)}</TD>
                      <TD>{store.patientName(r.patientId)}</TD>
                      <TD>{p && <VersicherungBadge art={p.versicherung} />}</TD>
                      <TD className="text-right tabular-nums">{eur(summeRechnung(r))}</TD>
                      <TD>{datum(r.faelligAm)}</TD>
                      <TD>
                        <RechnungStatusBadge status={r.status} mahnstufe={r.mahnstufe} />
                        {r.zahlungslinkGesendetAm && r.status !== "bezahlt" && <span className="ml-2 text-sm text-muted-foreground">Link {datum(r.zahlungslinkGesendetAm)}</span>}
                      </TD>
                      <TD>
                        <div className="flex justify-end gap-1">
                          {r.status !== "bezahlt" && <Button size="sm" variant="outline" onClick={() => bezahlt(r)}>Als bezahlt markieren</Button>}
                          {r.status !== "bezahlt" && <Button size="sm" variant="ghost" onClick={() => link(r)}>Zahlungslink senden</Button>}
                          {r.status !== "bezahlt" && r.mahnstufe < 3 && <Button size="sm" variant="ghost" onClick={() => mahnen(r)}>Mahnen</Button>}
                          <Button size="sm" variant="ghost" onClick={() => setAnsichtId(r.id)}>Ansehen</Button>
                        </div>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <NeueRechnung open={neu} onClose={() => setNeu(false)} />

      <Dialog open={!!ansicht} onOpenChange={(o) => !o && setAnsichtId(null)}>
        <DialogContent wide>
          <DialogHeader className="no-print"><DialogTitle>Rechnung {ansicht?.nr}</DialogTitle></DialogHeader>
          {ansicht && <RechnungAnsicht r={ansicht} />}
          <DialogFooter className="no-print">
            <Button variant="outline" onClick={() => setAnsichtId(null)}>Schließen</Button>
            <Button onClick={() => window.print()}><Printer />Drucken</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RechnungAnsicht({ r }: { r: Rechnung }) {
  const store = useStore();
  const p = store.patient(r.patientId);
  return (
    <div className="print-area rounded-md bg-white p-6 text-[15px] text-foreground">
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <p className="text-lg font-semibold">{PRAXIS.name}</p>
          <p>{PRAXIS.inhaber}</p>
          <p>{PRAXIS.strasse}, {PRAXIS.plzOrt}</p>
          <p>{PRAXIS.telefon} · {PRAXIS.email}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold">Rechnung {r.nr}</p>
          <p>Datum {datum(r.datum)}</p>
          <p>Zahlbar bis {datum(r.faelligAm)}</p>
        </div>
      </div>
      {p && (
        <div className="mt-6">
          <p className="font-medium">{p.anrede === "Divers" ? "" : p.anrede} {p.vorname} {p.nachname}</p>
          <p>{p.strasse}</p>
          <p>{p.plz} {p.ort}</p>
        </div>
      )}
      <table className="mt-6 w-full">
        <thead>
          <tr className="border-b border-border text-left text-sm text-muted-foreground">
            <th className="py-2 font-medium">Leistung</th><th className="py-2 text-right font-medium">Anzahl</th><th className="py-2 text-right font-medium">Einzelpreis</th><th className="py-2 text-right font-medium">Betrag</th>
          </tr>
        </thead>
        <tbody>
          {r.positionen.map((pos, i) => (
            <tr key={i} className="border-b border-border/60">
              <td className="py-2">{pos.bezeichnung}</td>
              <td className="py-2 text-right tabular-nums">{pos.anzahl}</td>
              <td className="py-2 text-right tabular-nums">{eur(pos.einzelpreis)}</td>
              <td className="py-2 text-right tabular-nums">{eur(pos.anzahl * pos.einzelpreis)}</td>
            </tr>
          ))}
          <tr><td colSpan={3} className="py-3 text-right font-semibold">Rechnungsbetrag</td><td className="py-3 text-right text-lg font-semibold tabular-nums">{eur(summeRechnung(r))}</td></tr>
        </tbody>
      </table>
      <p className="mt-4 text-sm text-muted-foreground">Gemäß § 4 Nr. 14 UStG umsatzsteuerfrei.</p>
      <p className="mt-4">Bitte überweisen Sie den Betrag unter Angabe der Rechnungsnummer auf folgendes Konto:</p>
      <p>{PRAXIS.bank}, IBAN {PRAXIS.iban}</p>
      <p className="text-sm text-muted-foreground">Steuernummer {PRAXIS.steuernr}</p>
      {r.status === "bezahlt" && r.bezahltAm && <p className="mt-3 font-medium">Bezahlt am {datum(r.bezahltAm)}.</p>}
    </div>
  );
}

interface Pos { code: HeilmittelCode; anzahl: string }

function NeueRechnung({ open, onClose }: { open: boolean; onClose: () => void }) {
  const store = useStore();
  const heute = isoDay(new Date());
  const [patientId, setPatientId] = useState("");
  const [datumStr, setDatumStr] = useState(heute);
  const [pos, setPos] = useState<Pos[]>([{ code: "KG", anzahl: "1" }]);
  const [fehler, setFehler] = useState<string | null>(null);

  const kandidaten = store.patienten.filter((p) => p.versicherung !== "GKV").sort((a, b) => a.nachname.localeCompare(b.nachname));
  const summe = pos.reduce((s, p) => s + (Number(p.anzahl) || 0) * (PREISE.find((x) => x.code === p.code)?.privat ?? 0), 0);
  const faellig = datumStr ? isoDay(addDays(toDate(datumStr), 14)) : "";

  const reset = () => { setPatientId(""); setDatumStr(heute); setPos([{ code: "KG", anzahl: "1" }]); setFehler(null); };
  const schliessen = () => { reset(); onClose(); };

  const speichern = () => {
    if (!patientId) { setFehler("Bitte einen Patienten auswählen."); document.getElementById("re-patient")?.focus(); return; }
    if (!datumStr) { setFehler("Bitte ein Rechnungsdatum angeben."); document.getElementById("re-datum")?.focus(); return; }
    const gueltig = pos.filter((p) => Number(p.anzahl) > 0);
    if (!gueltig.length) { setFehler("Mindestens eine Position mit Anzahl größer 0 ist nötig."); return; }
    const r = store.addRechnung({
      patientId, datum: datumStr, faelligAm: faellig, status: "offen", mahnstufe: 0,
      positionen: gueltig.map((p) => {
        const pr = PREISE.find((x) => x.code === p.code)!;
        return { bezeichnung: pr.bezeichnung, anzahl: Number(p.anzahl), einzelpreis: pr.privat };
      }),
    });
    toast.success(`Rechnung ${r.nr} erstellt`, { description: `${eur(summe)}, fällig am ${datum(faellig)}` });
    schliessen();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && schliessen()}>
      <DialogContent wide>
        <DialogHeader>
          <DialogTitle>Rechnung erstellen</DialogTitle>
          <DialogDescription>Für Privatversicherte, Beihilfeberechtigte und Selbstzahler. Preise nach privater Preisliste.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Patient" htmlFor="re-patient" required>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger id="re-patient" aria-invalid={fehler?.includes("Patienten") || undefined}><SelectValue placeholder="Patient wählen" /></SelectTrigger>
              <SelectContent>
                {kandidaten.map((p) => <SelectItem key={p.id} value={p.id}>{p.nachname}, {p.vorname} ({p.versicherung})</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Rechnungsdatum" htmlFor="re-datum" required hint={faellig ? `Zahlungsziel 14 Tage, fällig am ${datum(faellig)}` : undefined}>
            <Input id="re-datum" type="date" value={datumStr} onChange={(e) => setDatumStr(e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Positionen</Label>
          {pos.map((p, i) => {
            const pr = PREISE.find((x) => x.code === p.code)!;
            return (
              <div key={i} className="grid grid-cols-[1fr_88px_110px_36px] items-center gap-2">
                <Select value={p.code} onValueChange={(v) => setPos(pos.map((x, j) => (j === i ? { ...x, code: v as HeilmittelCode } : x)))}>
                  <SelectTrigger aria-label={`Leistung ${i + 1}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{PREISE.map((x) => <SelectItem key={x.code} value={x.code}>{x.bezeichnung} ({eur(x.privat)})</SelectItem>)}</SelectContent>
                </Select>
                <Input type="number" min={1} aria-label={`Anzahl ${i + 1}`} value={p.anzahl} onChange={(e) => setPos(pos.map((x, j) => (j === i ? { ...x, anzahl: e.target.value } : x)))} />
                <span className="text-right text-[15px] tabular-nums">{eur((Number(p.anzahl) || 0) * pr.privat)}</span>
                <Button variant="ghost" size="icon" aria-label="Position entfernen" disabled={pos.length === 1} onClick={() => setPos(pos.filter((_, j) => j !== i))}><Trash2 /></Button>
              </div>
            );
          })}
          <div>
            <Button variant="outline" size="sm" onClick={() => setPos([...pos, { code: "KG", anzahl: "1" }])}><Plus />Weitere Position hinzufügen</Button>
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <p className="text-sm text-bad">{fehler}</p>
          <p className="text-[15px]">Rechnungsbetrag <strong className="text-[17px] tabular-nums">{eur(summe)}</strong></p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={schliessen}>Abbrechen</Button>
          <Button onClick={speichern}>Rechnung speichern</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
