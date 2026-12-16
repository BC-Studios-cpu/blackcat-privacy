import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { FileText, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { TerminStatusBadge, TERMIN_STATUS_STYLE } from "@/components/common";
import { useStore } from "@/store/AppStore";
import { RAEUME, THERAPEUTEN } from "@/data/stammdaten";
import type { TerminStatus } from "@/data/types";
import { datum, uhrzeit, wochentag, startOfDay, toDate } from "@/lib/format";

const STATUS: TerminStatus[] = ["bestätigt", "offen", "abgesagt", "no-show", "erledigt"];

export function TerminDetailDialog({ terminId, onClose }: { terminId: string | null; onClose: () => void }) {
  const st = useStore();
  const navigate = useNavigate();
  const t = st.termine.find((x) => x.id === terminId);
  const p = st.patient(t?.patientId);
  const vo = st.verordnung(t?.verordnungId);
  const th = THERAPEUTEN.find((x) => x.id === t?.therapeutId);
  const raum = t?.raumId === "hb" ? "Hausbesuch" : RAEUME.find((r) => r.id === t?.raumId)?.name;
  const smsOk = !!p?.einwilligungen.sms.erteilt;
  const darfDokumentieren = !!t && t.status !== "abgesagt" && startOfDay(toDate(t.start)).getTime() <= startOfDay(new Date()).getTime();

  return (
    <Dialog open={!!t} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        {t && p && (
          <>
            <DialogHeader>
              <DialogTitle>{p.vorname} {p.nachname}</DialogTitle>
              <DialogDescription>
                {wochentag(t.start).slice(0, 2)}, {datum(t.start)}, {uhrzeit(t.start)} Uhr · {t.dauerMin} Min. · {t.heilmittel}
              </DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-[15px]">
              <dt className="text-muted-foreground">Patient</dt>
              <dd><Link className="text-primary hover:underline" to={`/patienten/${p.id}`}>{p.nachname}, {p.vorname} ({p.nr})</Link></dd>
              <dt className="text-muted-foreground">Verordnung</dt>
              <dd>{vo ? <Link className="text-primary hover:underline" to={`/verordnungen/${vo.id}`}>{vo.nr} · {vo.icd10}</Link> : "Ohne Verordnung"}</dd>
              <dt className="text-muted-foreground">Therapeut</dt>
              <dd>{th ? `${th.vorname} ${th.nachname}` : "–"}</dd>
              <dt className="text-muted-foreground">Raum</dt>
              <dd>{raum ?? "–"}</dd>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="flex items-center gap-2">
                <TerminStatusBadge status={t.status} />
                {t.doku && <span className="text-sm text-muted-foreground">Dokumentation vorhanden</span>}
              </dd>
            </dl>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="termin-status">Status ändern</Label>
              <Select value={t.status} onValueChange={(v) => { st.updateTermin(t.id, { status: v as TerminStatus }); toast.success(`Status geändert: ${TERMIN_STATUS_STYLE[v as TerminStatus].label}`); }}>
                <SelectTrigger id="termin-status"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUS.map((s) => <SelectItem key={s} value={s}>{TERMIN_STATUS_STYLE[s].label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <Button
                variant="outline"
                disabled={!smsOk}
                className="justify-start"
                onClick={() => { st.smsSenden([t.id]); toast.success(`SMS-Erinnerung an ${p.telefon} gesendet`); }}
              >
                <MessageSquare /> SMS-Erinnerung senden
              </Button>
              <p className="text-sm text-muted-foreground">
                {smsOk ? (t.smsGesendetAm ? `Zuletzt gesendet am ${datum(t.smsGesendetAm)}, ${uhrzeit(t.smsGesendetAm)} Uhr. ` : "") + "Demo: kein echter Versand." : "Keine SMS-Einwilligung"}
              </p>
            </div>
            <DialogFooter>
              {t.status !== "abgesagt" && t.status !== "erledigt" && (
                <Button variant="outline" onClick={() => { st.updateTermin(t.id, { status: "abgesagt" }); toast.success("Termin abgesagt"); onClose(); }}>Termin absagen</Button>
              )}
              {darfDokumentieren && (
                <Button onClick={() => navigate(`/dokumentation?termin=${t.id}`)}><FileText /> {t.doku ? "Dokumentation öffnen" : "Dokumentieren"}</Button>
              )}
              <Button variant="outline" onClick={onClose}>Schließen</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
