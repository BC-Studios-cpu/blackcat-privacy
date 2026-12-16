import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, Plus, Search } from "lucide-react";
import { PageHeader, VoStatusBadge, EmptyState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { useStore } from "@/store/AppStore";
import { KOSTENTRAEGER } from "@/data/stammdaten";
import type { VerordnungStatus } from "@/data/types";
import { einheitenVerbraucht, pruefeVerordnung } from "@/lib/rules";
import { datum } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATI: ("alle" | VerordnungStatus)[] = ["alle", "neu", "in Behandlung", "abgeschlossen", "abgerechnet"];

export default function Verordnungen() {
  const { verordnungen, termine, patient, patientName } = useStore();
  const navigate = useNavigate();
  const [status, setStatus] = useState<(typeof STATI)[number]>("alle");
  const [suche, setSuche] = useState("");
  const [nurWarn, setNurWarn] = useState(false);

  const zeilen = useMemo(
    () =>
      verordnungen.map((v) => {
        const pruef = pruefeVerordnung(v, patient(v.patientId), termine).filter((p) => p.level !== "hinweis");
        return { v, pruef, verbraucht: einheitenVerbraucht(v, termine), name: patientName(v.patientId) };
      }),
    [verordnungen, termine, patient, patientName],
  );

  const anzahl = (s: (typeof STATI)[number]) => (s === "alle" ? zeilen.length : zeilen.filter((z) => z.v.status === s).length);

  const q = suche.trim().toLowerCase();
  const sichtbar = zeilen
    .filter((z) => status === "alle" || z.v.status === status)
    .filter((z) => !nurWarn || z.pruef.length > 0)
    .filter((z) => !q || [z.v.nr, z.name, z.v.icd10, z.v.icd10Text, z.v.arzt, z.v.heilmittel ?? ""].some((s) => s.toLowerCase().includes(q)))
    .sort((a, b) => b.v.ausstellungsdatum.localeCompare(a.v.ausstellungsdatum));

  return (
    <div>
      <PageHeader
        title="Verordnungen"
        description="Heilmittelverordnungen mit automatischer Prüfung von Fristen, Einheiten und Pflichtangaben"
        actions={<Button onClick={() => navigate("/verordnungen/neu")}><Plus className="h-4 w-4" />Verordnung erfassen</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap gap-1 rounded-md bg-muted p-1" role="group" aria-label="Status filtern">
          {STATI.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              aria-pressed={status === s}
              className={cn(
                "rounded px-3 py-1.5 text-[15px] transition-colors",
                status === s ? "bg-card font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s === "alle" ? "Alle" : s} <span className="tabular-nums text-muted-foreground">({anzahl(s)})</span>
            </button>
          ))}
        </div>
        <div className="relative w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="VO-Nr., Patient, Diagnose" className="pl-9" aria-label="Verordnungen durchsuchen" />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="nur-warn" checked={nurWarn} onCheckedChange={(c) => setNurWarn(c === true)} />
          <Label htmlFor="nur-warn" className="cursor-pointer text-[15px] font-normal">nur mit Warnungen</Label>
        </div>
      </div>

      {sichtbar.length === 0 ? (
        <EmptyState title="Keine Verordnungen gefunden" text="Filter oder Suchbegriff anpassen oder eine neue Verordnung erfassen." action={<Button variant="outline" onClick={() => { setStatus("alle"); setSuche(""); setNurWarn(false); }}>Filter zurücksetzen</Button>} />
      ) : (
        <Card className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>VO-Nr.</TH><TH>Patient</TH><TH>Kostenträger</TH><TH>Ausgestellt</TH><TH>Heilmittel</TH><TH>Gruppe</TH><TH className="min-w-[170px]">Fortschritt</TH><TH>Status</TH><TH className="w-12"><span className="sr-only">Prüfung</span></TH>
              </TR>
            </THead>
            <TBody>
              {sichtbar.map(({ v, pruef, verbraucht, name }) => {
                const kt = KOSTENTRAEGER.find((k) => k.id === v.kostentraegerId);
                const hatFehler = pruef.some((p) => p.level === "fehler");
                return (
                  <TR key={v.id} onClick={() => navigate(`/verordnungen/${v.id}`)} className="cursor-pointer hover:bg-muted/60">
                    <TD className="whitespace-nowrap font-medium"><Link to={`/verordnungen/${v.id}`} onClick={(e) => e.stopPropagation()} className="hover:underline">{v.nr}</Link></TD>
                    <TD><Link to={`/patienten/${v.patientId}`} onClick={(e) => e.stopPropagation()} className="text-primary hover:underline">{name}</Link></TD>
                    <TD className="text-[15px]">{kt?.name ?? "Selbstzahler"}</TD>
                    <TD className="whitespace-nowrap tabular-nums">{datum(v.ausstellungsdatum)}</TD>
                    <TD className="whitespace-nowrap">{v.heilmittel ?? "–"}{v.ergaenzendesHeilmittel ? ` + ${v.ergaenzendesHeilmittel}` : ""}</TD>
                    <TD>{v.diagnosegruppe ?? "–"}</TD>
                    <TD>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm tabular-nums">{verbraucht} von {v.einheiten} Einheiten</span>
                        <Progress value={verbraucht} max={v.einheiten} tone={verbraucht >= v.einheiten ? "ok" : "primary"} />
                      </div>
                    </TD>
                    <TD><VoStatusBadge status={v.status} /></TD>
                    <TD>
                      {pruef.length > 0 && (
                        <span
                          title={pruef.map((p) => p.text).join("\n")}
                          aria-label={`${pruef.length} Prüfhinweise`}
                          className={cn("inline-flex items-center gap-1 text-sm font-medium tabular-nums", hatFehler ? "text-bad" : "text-warn")}
                        >
                          <AlertTriangle className="h-4 w-4" />{pruef.length}
                        </span>
                      )}
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
