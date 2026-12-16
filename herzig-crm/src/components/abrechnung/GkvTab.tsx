import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plug } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, SammelStatusBadge } from "@/components/common";
import { KOSTENTRAEGER } from "@/data/stammdaten";
import { datum, eur } from "@/lib/format";
import { behandlungsKosten, preisProEinheit, zuzahlungBetrag } from "@/lib/rules";
import { useStore } from "@/store/AppStore";
import { Verlauf } from "./shared";

export default function GkvTab({ uebermitteln }: { uebermitteln: (id: string) => void }) {
  const store = useStore();
  const { verordnungen, patienten, zuzahlungen, sammelabrechnungen } = store;
  const [auswahl, setAuswahl] = useState<Set<string>>(new Set());
  const [previewId, setPreviewId] = useState<string | null>(null);

  const bereit = useMemo(
    () =>
      verordnungen
        .filter((v) => v.status === "abgeschlossen" && !v.sammelabrechnungId && KOSTENTRAEGER.find((k) => k.id === v.kostentraegerId)?.typ === "GKV")
        .map((v) => {
          const patient = patienten.find((p) => p.id === v.patientId);
          const kosten = behandlungsKosten(v);
          const zz = zuzahlungBetrag(v, patient);
          const zzStatus = patient?.zuzahlungsbefreit ? "befreit" : zuzahlungen.some((z) => z.verordnungId === v.id) ? "bezahlt" : "offen";
          return { v, patient, kosten, zz, zzStatus, kt: KOSTENTRAEGER.find((k) => k.id === v.kostentraegerId) };
        }),
    [verordnungen, patienten, zuzahlungen],
  );

  const gewaehlt = bereit.filter((b) => auswahl.has(b.v.id));
  const alle = bereit.length > 0 && gewaehlt.length === bereit.length;
  const offeneZz = gewaehlt.some((b) => b.zzStatus === "offen");
  const summeAuswahl = gewaehlt.reduce((s, b) => s + b.kosten - b.zz, 0);

  const toggle = (id: string, on: boolean) =>
    setAuswahl((prev) => {
      const n = new Set(prev);
      if (on) n.add(id); else n.delete(id);
      return n;
    });

  const erstellen = () => {
    const ids = gewaehlt.map((b) => b.v.id);
    if (!ids.length) return;
    const sa = store.sammelabrechnungErstellen(ids);
    setAuswahl(new Set());
    toast.success(`Sammelabrechnung ${sa.nr} erstellt`, { description: `${ids.length} Verordnung${ids.length === 1 ? "" : "en"}, ${eur(sa.summeNetto)} an die Kassen` });
    setPreviewId(sa.id);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="info"><Plug className="h-3.5 w-3.5" />Schnittstelle zum Abrechnungszentrum (§ 302 SGB V)</Badge>
        <span className="text-[15px] text-muted-foreground">Demo: Übermittlung wird simuliert.</span>
      </div>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Abrechnungsbereit</CardTitle>
            <p className="mt-1 text-[15px] text-muted-foreground">Abgeschlossene GKV-Verordnungen, die noch in keiner Sammelabrechnung enthalten sind.</p>
          </div>
          <Button onClick={erstellen} disabled={!gewaehlt.length}>
            Sammelabrechnung erstellen ({gewaehlt.length})
          </Button>
        </CardHeader>
        <CardContent>
          {bereit.length === 0 ? (
            <p className="py-6 text-[15px] text-muted-foreground">Aktuell ist keine Verordnung abrechnungsbereit. Verordnungen erscheinen hier, sobald sie abgeschlossen sind.</p>
          ) : (
            <>
              <Table>
                <THead>
                  <TR>
                    <TH className="w-10">
                      <Checkbox
                        aria-label="Alle auswählen"
                        checked={alle ? true : gewaehlt.length ? "indeterminate" : false}
                        onCheckedChange={(c) => setAuswahl(c === true ? new Set(bereit.map((b) => b.v.id)) : new Set())}
                      />
                    </TH>
                    <TH>VO-Nr</TH>
                    <TH>Patient</TH>
                    <TH>Kostenträger</TH>
                    <TH>Heilmittel</TH>
                    <TH className="text-right">Einheiten</TH>
                    <TH className="text-right">Behandlungskosten</TH>
                    <TH className="text-right">Zuzahlung</TH>
                    <TH className="text-right">Betrag an Kasse</TH>
                  </TR>
                </THead>
                <TBody>
                  {bereit.map((b) => (
                    <TR key={b.v.id} className={auswahl.has(b.v.id) ? "bg-petrol-50/60" : "hover:bg-muted/50"}>
                      <TD><Checkbox aria-label={`${b.v.nr} auswählen`} checked={auswahl.has(b.v.id)} onCheckedChange={(c) => toggle(b.v.id, c === true)} /></TD>
                      <TD><Link to={`/verordnungen/${b.v.id}`} className="text-primary hover:underline">{b.v.nr}</Link></TD>
                      <TD>{store.patientName(b.v.patientId)}</TD>
                      <TD>{b.kt?.name ?? "–"}</TD>
                      <TD>{b.v.heilmittel}{b.v.ergaenzendesHeilmittel ? ` + ${b.v.ergaenzendesHeilmittel}` : ""}</TD>
                      <TD className="text-right tabular-nums">{b.v.einheiten}</TD>
                      <TD className="text-right tabular-nums">{eur(b.kosten)}</TD>
                      <TD className="text-right">
                        <span className="tabular-nums">{eur(b.zz)}</span>{" "}
                        <Badge variant={b.zzStatus === "offen" ? "warn" : b.zzStatus === "bezahlt" ? "ok" : "neutral"}>{b.zzStatus}</Badge>
                      </TD>
                      <TD className="text-right font-medium tabular-nums">{eur(b.kosten - b.zz)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[15px]">
                <span className="text-muted-foreground">
                  {offeneZz ? "Zuzahlung offen – trotzdem abrechenbar, Forderung bleibt bei der Praxis." : " "}
                </span>
                <span>{gewaehlt.length} ausgewählt, Betrag an Kassen <strong className="tabular-nums">{eur(summeAuswahl)}</strong></span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Sammelabrechnungen</CardTitle></CardHeader>
        <CardContent>
          {sammelabrechnungen.length === 0 ? (
            <EmptyState title="Noch keine Sammelabrechnung" text="Wähle oben abrechnungsbereite Verordnungen aus." />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Nr</TH><TH>Erstellt</TH><TH className="text-right">Anzahl VOs</TH><TH className="text-right">Brutto</TH>
                  <TH className="text-right">Zuzahlung</TH><TH className="text-right">Netto</TH><TH>Status</TH><TH>Verlauf</TH>
                  <TH>Übermittelt am</TH><TH>Bezahlt am</TH><TH />
                </TR>
              </THead>
              <TBody>
                {sammelabrechnungen.map((s) => (
                  <TR key={s.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setPreviewId(s.id)}>
                    <TD className="whitespace-nowrap font-medium">{s.nr}</TD>
                    <TD>{datum(s.erstelltAm)}</TD>
                    <TD className="text-right tabular-nums">{s.verordnungIds.length}</TD>
                    <TD className="text-right tabular-nums">{eur(s.summeBrutto)}</TD>
                    <TD className="text-right tabular-nums">{eur(s.summeZuzahlung)}</TD>
                    <TD className="text-right font-medium tabular-nums">{eur(s.summeNetto)}</TD>
                    <TD><SammelStatusBadge status={s.status} /></TD>
                    <TD><Verlauf status={s.status} /></TD>
                    <TD>{s.uebermitteltAm ? datum(s.uebermitteltAm) : "–"}</TD>
                    <TD>{s.bezahltAm ? datum(s.bezahltAm) : "–"}</TD>
                    <TD onClick={(e) => e.stopPropagation()}>
                      {s.status === "erstellt" ? (
                        <Button size="sm" onClick={() => uebermitteln(s.id)}>Übermitteln</Button>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => setPreviewId(s.id)}>Ansehen</Button>
                      )}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <VorschauDialog id={previewId} onClose={() => setPreviewId(null)} uebermitteln={uebermitteln} />
    </div>
  );
}

function VorschauDialog({ id, onClose, uebermitteln }: { id: string | null; onClose: () => void; uebermitteln: (id: string) => void }) {
  const store = useStore();
  const sa = store.sammelabrechnungen.find((s) => s.id === id);

  const gruppen = useMemo(() => {
    if (!sa) return [];
    const map = new Map<string, { kt: (typeof KOSTENTRAEGER)[number] | undefined; zeilen: { vo: NonNullable<ReturnType<typeof store.verordnung>>; brutto: number; zz: number }[] }>();
    for (const vid of sa.verordnungIds) {
      const vo = store.verordnungen.find((v) => v.id === vid);
      if (!vo) continue;
      const patient = store.patienten.find((p) => p.id === vo.patientId);
      const key = vo.kostentraegerId ?? "-";
      if (!map.has(key)) map.set(key, { kt: KOSTENTRAEGER.find((k) => k.id === vo.kostentraegerId), zeilen: [] });
      map.get(key)!.zeilen.push({ vo, brutto: behandlungsKosten(vo), zz: zuzahlungBetrag(vo, patient) });
    }
    return [...map.values()].sort((a, b) => (a.kt?.name ?? "").localeCompare(b.kt?.name ?? ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sa, store.verordnungen, store.patienten]);

  return (
    <Dialog open={!!sa} onOpenChange={(o) => !o && onClose()}>
      <DialogContent wide className="max-w-5xl">
        {sa && (
          <>
            <DialogHeader>
              <DialogTitle>Sammelabrechnung {sa.nr}</DialogTitle>
              <DialogDescription>Vorschau der Positionen je Kostenträger, erstellt am {datum(sa.erstelltAm)}</DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap items-center gap-3">
              <SammelStatusBadge status={sa.status} />
              <Verlauf status={sa.status} />
              {sa.status === "übermittelt" && <span className="text-sm text-muted-foreground">Zahlungseingang wird erwartet (Demo-Simulation).</span>}
            </div>
            <div className="flex flex-col gap-5">
              {gruppen.map((g, i) => {
                const zw = g.zeilen.reduce((s, z) => s + z.brutto - z.zz, 0);
                return (
                  <div key={i}>
                    <h3 className="mb-1 text-[15px] font-semibold">{g.kt?.name ?? "Ohne Kostenträger"} <span className="font-normal text-muted-foreground">IK {g.kt?.ik ?? "–"}</span></h3>
                    <Table>
                      <THead>
                        <TR><TH>Patient</TH><TH>Versichertennr.</TH><TH>VO-Nr</TH><TH>Heilmittel</TH><TH className="text-right">Menge × Preis</TH><TH className="text-right">Brutto</TH><TH className="text-right">Zuzahlung</TH><TH className="text-right">Netto</TH></TR>
                      </THead>
                      <TBody>
                        {g.zeilen.map(({ vo, brutto, zz }) => (
                          <TR key={vo.id}>
                            <TD>{store.patientName(vo.patientId)}</TD>
                            <TD>{store.patient(vo.patientId)?.versichertenNr ?? "–"}</TD>
                            <TD>{vo.nr}</TD>
                            <TD>{vo.heilmittel}</TD>
                            <TD className="text-right tabular-nums">{vo.einheiten} × {eur(preisProEinheit(vo))}</TD>
                            <TD className="text-right tabular-nums">{eur(brutto)}</TD>
                            <TD className="text-right tabular-nums">{eur(zz)}</TD>
                            <TD className="text-right tabular-nums">{eur(brutto - zz)}</TD>
                          </TR>
                        ))}
                        <TR className="border-0 bg-muted/50">
                          <TD colSpan={7} className="text-right text-[15px] font-medium">Zwischensumme {g.kt?.name}</TD>
                          <TD className="text-right font-medium tabular-nums">{eur(zw)}</TD>
                        </TR>
                      </TBody>
                    </Table>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-baseline justify-end gap-x-8 gap-y-1 text-[15px]">
              <span>Brutto <strong className="tabular-nums">{eur(sa.summeBrutto)}</strong></span>
              <span>Zuzahlung <strong className="tabular-nums">{eur(sa.summeZuzahlung)}</strong></span>
              <span className="text-[17px]">Gesamtsumme an Kassen <strong className="tabular-nums">{eur(sa.summeNetto)}</strong></span>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>Schließen</Button>
              {sa.status === "erstellt" && <Button onClick={() => uebermitteln(sa.id)}>An Abrechnungszentrum übermitteln</Button>}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
