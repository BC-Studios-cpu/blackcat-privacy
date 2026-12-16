import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { EmptyState, PageHeader, TerminStatusBadge } from "@/components/common";
import { DokuFormular, DokuKopf, DokuLesen } from "@/components/doku/DokuDialog";
import { THERAPEUTEN } from "@/data/stammdaten";
import type { Termin } from "@/data/types";
import { addDays, datum, isoDay, isoLocal, startOfWeek, uhrzeit } from "@/lib/format";
import { useStore } from "@/store/AppStore";

export default function Dokumentation() {
  const store = useStore();
  const { termine, rolle, aktiverTherapeutId } = store;
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState("alle");

  const therapeutFilter = rolle === "therapeut" ? aktiverTherapeutId : filter;
  const passt = (t: Termin) => therapeutFilter === "alle" || t.therapeutId === therapeutFilter;

  const { offen, fertig } = useMemo(() => {
    const jetzt = new Date();
    const von = isoLocal(startOfWeek(jetzt)).slice(0, 10) + "T00:00";
    const bis = isoDay(addDays(jetzt, 0)) + "T23:59";
    const offen = termine
      .filter((t) => !t.doku && t.start >= von && t.start <= bis && (t.status === "bestätigt" || t.status === "offen" || t.status === "erledigt"))
      .filter(passt)
      .sort((a, b) => a.start.localeCompare(b.start));
    const fertig = termine.filter((t) => t.doku).filter(passt).sort((a, b) => b.start.localeCompare(a.start)).slice(0, 20);
    return { offen, fertig };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termine, therapeutFilter]);

  const offenId = params.get("termin");
  const aktuell = termine.find((t) => t.id === offenId);

  const oeffnen = (id: string) => {
    const p = new URLSearchParams(params);
    p.set("termin", id);
    setParams(p, { replace: true });
  };
  const schliessen = () => {
    const p = new URLSearchParams(params);
    p.delete("termin");
    setParams(p, { replace: true });
  };

  const tabelle = (liste: Termin[], aktion: "dokumentieren" | "ansehen") => (
    <Table>
      <THead>
        <TR><TH>Datum</TH><TH>Uhrzeit</TH><TH>Patient</TH><TH>Heilmittel</TH><TH>Verordnung</TH><TH>Therapeut</TH>{aktion === "dokumentieren" && <TH>Status</TH>}<TH /></TR>
      </THead>
      <TBody>
        {liste.map((t) => {
          const th = THERAPEUTEN.find((x) => x.id === t.therapeutId);
          return (
            <TR key={t.id} className="hover:bg-muted/60">
              <TD className="whitespace-nowrap">{datum(t.start)}</TD>
              <TD className="tabular-nums">{uhrzeit(t.start)}</TD>
              <TD className="font-medium">{store.patientName(t.patientId)}</TD>
              <TD>{t.heilmittel}</TD>
              <TD>{store.verordnung(t.verordnungId)?.nr ?? "–"}</TD>
              <TD>{th?.nachname}</TD>
              {aktion === "dokumentieren" && <TD><TerminStatusBadge status={t.status} /></TD>}
              <TD className="text-right">
                <Button size="sm" variant={aktion === "dokumentieren" ? "default" : "outline"} onClick={() => oeffnen(t.id)}>
                  {aktion === "dokumentieren" ? "Dokumentieren" : "Ansehen"}
                </Button>
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );

  return (
    <div>
      <PageHeader
        title="Behandlungsdokumentation"
        description="Behandlung dokumentieren, Schmerzverlauf festhalten und Unterschrift des Patienten einholen"
        actions={
          rolle !== "therapeut" ? (
            <div className="w-56">
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger aria-label="Therapeut filtern"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="alle">Alle Therapeuten</SelectItem>
                  {THERAPEUTEN.map((t) => <SelectItem key={t.id} value={t.id}>{t.vorname} {t.nachname}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader><CardTitle>Zu dokumentieren ({offen.length})</CardTitle></CardHeader>
          <CardContent>
            {offen.length ? tabelle(offen, "dokumentieren") : (
              <p className="py-4 text-[15px] text-muted-foreground">Alle Behandlungen dieser Woche sind dokumentiert.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Zuletzt dokumentiert</CardTitle></CardHeader>
          <CardContent>
            {fertig.length ? tabelle(fertig, "ansehen") : <EmptyState title="Noch keine Dokumentation" text="Dokumentierte Behandlungen erscheinen hier." />}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!aktuell} onOpenChange={(o) => { if (!o) schliessen(); }}>
        <DialogContent wide>
          {aktuell && (
            <>
              <DialogHeader>
                <DialogTitle>{aktuell.doku ? "Dokumentation ansehen" : "Behandlung dokumentieren"}</DialogTitle>
                <DokuKopf termin={aktuell} />
              </DialogHeader>
              {aktuell.doku ? <DokuLesen termin={aktuell} onFertig={schliessen} /> : <DokuFormular key={aktuell.id} termin={aktuell} onFertig={schliessen} />}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
