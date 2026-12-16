import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, VersicherungBadge, EmptyState } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Segment } from "@/components/patient/Segment";
import { PatientForm } from "@/components/patient/PatientForm";
import { KOSTENTRAEGER } from "@/data/stammdaten";
import type { Versicherungsart } from "@/data/types";
import { alter, datum, isoLocal, uhrzeit } from "@/lib/format";
import { useStore } from "@/store/AppStore";

type Filter = "alle" | Versicherungsart;

export default function Patienten() {
  const { patienten, verordnungen, termine, addPatient } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [suche, setSuche] = useState("");
  const [filter, setFilter] = useState<Filter>("alle");
  const [dialog, setDialog] = useState(params.get("neu") === "1");

  useEffect(() => {
    if (params.get("neu") === "1") setDialog(true);
  }, [params]);

  const schliessen = (offen: boolean) => {
    setDialog(offen);
    if (!offen && params.has("neu")) {
      const p = new URLSearchParams(params);
      p.delete("neu");
      setParams(p, { replace: true });
    }
  };

  const zeilen = useMemo(() => {
    const jetzt = isoLocal(new Date());
    return patienten.map((p) => {
      const aktiv = verordnungen.filter((v) => v.patientId === p.id && (v.status === "neu" || v.status === "in Behandlung")).length;
      const naechster = termine
        .filter((t) => t.patientId === p.id && t.start >= jetzt && (t.status === "bestätigt" || t.status === "offen"))
        .sort((a, b) => a.start.localeCompare(b.start))[0];
      return { p, aktiv, naechster, kt: KOSTENTRAEGER.find((k) => k.id === p.kostentraegerId) };
    });
  }, [patienten, verordnungen, termine]);

  const zaehler = useMemo(() => {
    const z: Record<Filter, number> = { alle: patienten.length, GKV: 0, PKV: 0, Beihilfe: 0, Selbstzahler: 0 };
    patienten.forEach((p) => { z[p.versicherung]++; });
    return z;
  }, [patienten]);

  const sichtbar = useMemo(() => {
    const q = suche.trim().toLowerCase();
    const qZiffern = q.replace(/\D/g, "");
    return zeilen
      .filter(({ p }) => filter === "alle" || p.versicherung === filter)
      .filter(({ p }) => {
        if (!q) return true;
        return (
          `${p.vorname} ${p.nachname}`.toLowerCase().includes(q) ||
          `${p.nachname}, ${p.vorname}`.toLowerCase().includes(q) ||
          p.nr.toLowerCase().includes(q) ||
          (qZiffern.length >= 3 && p.telefon.replace(/\D/g, "").includes(qZiffern))
        );
      })
      .sort((a, b) => a.p.nachname.localeCompare(b.p.nachname, "de") || a.p.vorname.localeCompare(b.p.vorname, "de"));
  }, [zeilen, suche, filter]);

  return (
    <div>
      <PageHeader
        title="Patienten"
        description={`${patienten.length} Patienten in der Praxis`}
        actions={<Button onClick={() => schliessen(true)}><Plus className="h-4 w-4" />Neuer Patient</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Patienten suchen"
            placeholder="Name, Patientennummer oder Telefon"
            className="pl-9"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
          />
        </div>
        <Segment
          ariaLabel="Nach Versicherungsart filtern"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "alle", label: "Alle", count: zaehler.alle },
            { value: "GKV", label: "GKV", count: zaehler.GKV },
            { value: "PKV", label: "PKV", count: zaehler.PKV },
            { value: "Beihilfe", label: "Beihilfe", count: zaehler.Beihilfe },
            { value: "Selbstzahler", label: "Selbstzahler", count: zaehler.Selbstzahler },
          ]}
        />
      </div>

      {sichtbar.length === 0 ? (
        <EmptyState
          title="Keine Patienten gefunden"
          text="Prüfen Sie die Schreibweise oder setzen Sie den Filter zurück."
          action={<Button variant="outline" onClick={() => { setSuche(""); setFilter("alle"); }}>Filter zurücksetzen</Button>}
        />
      ) : (
        <Card className="p-2">
          <Table>
            <THead>
              <TR>
                <TH>Nr.</TH>
                <TH>Name</TH>
                <TH>Geburtsdatum</TH>
                <TH>Versicherung</TH>
                <TH>Kostenträger</TH>
                <TH>Telefon</TH>
                <TH>Zuzahlung</TH>
                <TH className="text-right">Aktive VO</TH>
                <TH>Nächster Termin</TH>
              </TR>
            </THead>
            <TBody>
              {sichtbar.map(({ p, aktiv, naechster, kt }) => (
                <TR
                  key={p.id}
                  className="cursor-pointer hover:bg-muted/60"
                  tabIndex={0}
                  onClick={() => navigate(`/patienten/${p.id}`)}
                  onKeyDown={(e) => { if (e.key === "Enter") navigate(`/patienten/${p.id}`); }}
                >
                  <TD className="tabular-nums text-muted-foreground">{p.nr}</TD>
                  <TD className="font-medium">{p.nachname}, {p.vorname}</TD>
                  <TD className="whitespace-nowrap">{datum(p.geburtsdatum)} <span className="text-sm text-muted-foreground">({alter(p.geburtsdatum)})</span></TD>
                  <TD><VersicherungBadge art={p.versicherung} /></TD>
                  <TD>{kt?.name ?? "–"}</TD>
                  <TD className="whitespace-nowrap">{p.telefon}</TD>
                  <TD>{p.zuzahlungsbefreit ? <Badge variant="ok">befreit</Badge> : <span className="text-muted-foreground">–</span>}</TD>
                  <TD className="text-right tabular-nums">{aktiv || <span className="text-muted-foreground">–</span>}</TD>
                  <TD className="whitespace-nowrap">{naechster ? `${datum(naechster.start)}, ${uhrzeit(naechster.start)}` : <span className="text-muted-foreground">–</span>}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      )}

      <Dialog open={dialog} onOpenChange={schliessen}>
        <DialogContent wide>
          <DialogHeader>
            <DialogTitle>Neuer Patient</DialogTitle>
            <DialogDescription>Felder mit * sind Pflicht. Die Patientennummer wird automatisch vergeben.</DialogDescription>
          </DialogHeader>
          <PatientForm
            mode="neu"
            onCancel={() => schliessen(false)}
            onSubmit={(d) => {
              const p = addPatient(d);
              toast.success(`Patient ${p.vorname} ${p.nachname} angelegt (${p.nr})`);
              schliessen(false);
              navigate(`/patienten/${p.id}`);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
