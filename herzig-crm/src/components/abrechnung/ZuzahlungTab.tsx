import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/common";
import type { ZuzahlungZahlung } from "@/data/types";
import { datum, eur } from "@/lib/format";
import { zuzahlungAufschluesselung } from "@/lib/rules";
import { useStore } from "@/store/AppStore";
import Quittung from "./Quittung";
import { zuzahlungsZeilen, type ZuzahlungStatus } from "./shared";

type Filter = "alle" | ZuzahlungStatus;
const FILTER: { id: Filter; label: string }[] = [
  { id: "offen", label: "Offen" }, { id: "bezahlt", label: "Bezahlt" }, { id: "befreit", label: "Befreit" }, { id: "alle", label: "Alle" },
];

export default function ZuzahlungTab() {
  const store = useStore();
  const [params, setParams] = useSearchParams();
  const voParam = params.get("vo");
  const [filter, setFilter] = useState<Filter>("offen");
  const [kassierId, setKassierId] = useState<string | null>(null);
  const [zahlart, setZahlart] = useState<ZuzahlungZahlung["zahlart"]>("bar");
  const [quittungId, setQuittungId] = useState<string | null>(null);
  const [frischeZahlung, setFrischeZahlung] = useState<ZuzahlungZahlung | null>(null);

  const alle = useMemo(() => zuzahlungsZeilen(store), [store.verordnungen, store.patienten, store.zuzahlungen]); // eslint-disable-line react-hooks/exhaustive-deps
  const offenSumme = alle.filter((z) => z.status === "offen").reduce((s, z) => s + z.betrag, 0);
  const offenAnzahl = alle.filter((z) => z.status === "offen").length;

  // ?vo=<id>: Zeile hervorheben, Kassieren direkt öffnen
  useEffect(() => {
    if (!voParam) return;
    const z = alle.find((x) => x.vo.id === voParam);
    if (!z) return;
    setFilter("alle");
    if (z.status === "offen") setKassierId(voParam);
    setTimeout(() => document.getElementById(`zz-${voParam}`)?.scrollIntoView({ block: "center" }), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voParam]);

  const zeilen = alle
    .filter((z) => filter === "alle" || z.status === filter)
    .sort((a, b) => (a.status === "offen" ? 0 : 1) - (b.status === "offen" ? 0 : 1) || b.vo.ausstellungsdatum.localeCompare(a.vo.ausstellungsdatum));

  const kassierZeile = alle.find((z) => z.vo.id === kassierId);
  const quittungZeile = alle.find((z) => z.vo.id === quittungId);
  const quittungZahlung = quittungId ? (frischeZahlung?.verordnungId === quittungId ? frischeZahlung : store.zuzahlungen.find((z) => z.verordnungId === quittungId)) : undefined;

  const schliesseKassieren = () => {
    setKassierId(null);
    if (voParam) { params.delete("vo"); setParams(params, { replace: true }); }
  };

  const buchen = () => {
    if (!kassierZeile) return;
    const z = store.zuzahlungKassieren(kassierZeile.vo.id, zahlart);
    toast.success(`Zuzahlung ${eur(kassierZeile.betrag)} gebucht`, { description: `Quittung ${z.quittungNr}, ${zahlart}` });
    setFrischeZahlung(z);
    setQuittungId(kassierZeile.vo.id);
    schliesseKassieren();
  };

  const a = kassierZeile ? zuzahlungAufschluesselung(kassierZeile.vo, kassierZeile.patient) : undefined;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[15px] text-muted-foreground">Offene Zuzahlungen</p>
          <p className="text-[26px] font-semibold leading-tight tabular-nums">{eur(offenSumme)} <span className="text-[15px] font-normal text-muted-foreground">aus {offenAnzahl} Verordnungen</span></p>
        </div>
        <div className="flex gap-1 rounded-md bg-muted p-1" role="group" aria-label="Filter">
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
      </div>
      <p className="text-[15px] text-muted-foreground">Berechnung nach Regel ab 01.01.2027: 10 % der Behandlungskosten + 15 € je Verordnung. Befreite Patienten zahlen automatisch 0,00 €.</p>

      <Card>
        <CardContent className="pt-4">
          {zeilen.length === 0 ? (
            <EmptyState title="Keine Einträge" text="Für diesen Filter gibt es keine Zuzahlungen." />
          ) : (
            <Table>
              <THead>
                <TR><TH>Patient</TH><TH>Verordnung</TH><TH className="text-right">Behandlungskosten</TH><TH>Berechnung</TH><TH>Status</TH><TH /></TR>
              </THead>
              <TBody>
                {zeilen.map((z) => {
                  const ag = zuzahlungAufschluesselung(z.vo, z.patient);
                  const zahl = store.zuzahlungen.find((x) => x.verordnungId === z.vo.id);
                  return (
                    <TR key={z.vo.id} id={`zz-${z.vo.id}`} className={z.vo.id === voParam ? "bg-petrol-50" : "hover:bg-muted/50"}>
                      <TD>{z.patient.nachname}, {z.patient.vorname}</TD>
                      <TD>{z.vo.nr}<span className="block text-sm text-muted-foreground">{z.vo.heilmittel}, {z.vo.einheiten} Einheiten</span></TD>
                      <TD className="text-right tabular-nums">{eur(ag.kosten)}</TD>
                      <TD className="whitespace-nowrap text-[15px]">
                        {z.status === "befreit" ? (
                          <span>0,00 € <Badge variant="neutral">befreit bis {z.patient.befreitBis ? datum(z.patient.befreitBis) : "unbefristet"}</Badge></span>
                        ) : (
                          <span className="tabular-nums">10 % = {eur(ag.prozent)} + {eur(ag.pauschale)} = <strong>{eur(ag.summe)}</strong></span>
                        )}
                      </TD>
                      <TD>
                        {z.status === "bezahlt" && zahl ? (
                          <span><Badge variant="ok">bezahlt</Badge> <span className="text-sm text-muted-foreground">{datum(zahl.bezahltAm)}, {zahl.zahlart}</span></span>
                        ) : z.status === "offen" ? <Badge variant="warn">offen</Badge> : <Badge variant="neutral">befreit</Badge>}
                      </TD>
                      <TD className="text-right">
                        {z.status === "offen" && <Button size="sm" variant="outline" onClick={() => { setZahlart("bar"); setKassierId(z.vo.id); }}>Kassieren</Button>}
                        {z.status === "bezahlt" && <Button size="sm" variant="outline" onClick={() => { setFrischeZahlung(null); setQuittungId(z.vo.id); }}>Quittung</Button>}
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!kassierZeile} onOpenChange={(o) => !o && schliesseKassieren()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Zuzahlung kassieren</DialogTitle>
            <DialogDescription>{kassierZeile?.patient.vorname} {kassierZeile?.patient.nachname}, {kassierZeile?.vo.nr}</DialogDescription>
          </DialogHeader>
          {a && (
            <>
              <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 rounded-md bg-muted/60 p-4 text-[15px]">
                <dt className="text-muted-foreground">Behandlungskosten</dt><dd className="text-right tabular-nums">{eur(a.kosten)}</dd>
                <dt className="text-muted-foreground">10 % Eigenanteil</dt><dd className="text-right tabular-nums">{eur(a.prozent)}</dd>
                <dt className="text-muted-foreground">Pauschale je Verordnung</dt><dd className="text-right tabular-nums">{eur(a.pauschale)}</dd>
                <dt className="border-t border-border pt-2 font-semibold">Zu zahlen</dt><dd className="border-t border-border pt-2 text-right text-lg font-semibold tabular-nums">{eur(a.summe)}</dd>
              </dl>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="zahlart">Zahlart</Label>
                <Select value={zahlart} onValueChange={(v) => setZahlart(v as ZuzahlungZahlung["zahlart"])}>
                  <SelectTrigger id="zahlart"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bar">bar</SelectItem>
                    <SelectItem value="EC-Karte">EC-Karte</SelectItem>
                    <SelectItem value="Überweisung">Überweisung</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={schliesseKassieren}>Abbrechen</Button>
            <Button onClick={buchen}>Zahlung buchen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Quittung vo={quittungZeile?.vo} patient={quittungZeile?.patient} zahlung={quittungZahlung} onClose={() => setQuittungId(null)} />
    </div>
  );
}
