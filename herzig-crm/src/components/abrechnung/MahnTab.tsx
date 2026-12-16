import { Fragment } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { datum, diffDays, eur, isoDay } from "@/lib/format";
import { useStore } from "@/store/AppStore";
import { summeRechnung } from "./shared";

export default function MahnTab() {
  const store = useStore();
  const heute = new Date();
  const offen = store.rechnungen.filter((r) => r.status !== "bezahlt");

  const bereiche = [
    { id: "ueber", titel: "Überfällig, noch nicht gemahnt", liste: offen.filter((r) => r.mahnstufe === 0 && r.faelligAm < isoDay(heute)), stufe: 0 },
    { id: "s1", titel: "Zahlungserinnerung (1. Stufe)", liste: offen.filter((r) => r.mahnstufe === 1), stufe: 1 },
    { id: "s2", titel: "2. Mahnung", liste: offen.filter((r) => r.mahnstufe === 2), stufe: 2 },
    { id: "s3", titel: "3. Mahnung / Inkasso-Prüfung", liste: offen.filter((r) => r.mahnstufe === 3), stufe: 3 },
  ];

  return (
    <Card>
      <CardContent className="pt-4">
        <Table>
          <THead>
            <TR><TH>Patient</TH><TH>Rechnung</TH><TH>Fällig am</TH><TH className="text-right">Tage überfällig</TH><TH className="text-right">Betrag</TH><TH /></TR>
          </THead>
          <TBody>
            {bereiche.map((b) => {
              const summe = b.liste.reduce((s, r) => s + summeRechnung(r), 0);
              return (
                <Fragment key={b.id}>
                  <TR className="border-0 bg-muted/60">
                    <TD colSpan={4} className="font-semibold">{b.titel}</TD>
                    <TD colSpan={2} className="text-right text-[15px]">{b.liste.length} {b.liste.length === 1 ? "Rechnung" : "Rechnungen"}, <strong className="tabular-nums">{eur(summe)}</strong></TD>
                  </TR>
                  {b.liste.length === 0 && (
                    <TR><TD colSpan={6} className="text-[15px] text-muted-foreground">Keine Rechnungen in dieser Stufe.</TD></TR>
                  )}
                  {b.liste.map((r) => (
                    <TR key={r.id} className="hover:bg-muted/40">
                      <TD>{store.patientName(r.patientId)}</TD>
                      <TD>{r.nr}</TD>
                      <TD>{datum(r.faelligAm)}</TD>
                      <TD className="text-right tabular-nums">{Math.max(0, diffDays(heute, r.faelligAm))}</TD>
                      <TD className="text-right tabular-nums">{eur(summeRechnung(r))}</TD>
                      <TD>
                        <div className="flex justify-end gap-1">
                          {b.stufe < 3 ? (
                            <Button size="sm" variant="outline" onClick={() => { store.mahnen(r.id); toast.success(`${r.nr}: ${b.stufe + 1}. Mahnstufe erstellt`); }}>Nächste Mahnstufe</Button>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => toast.success(`${r.nr} für Inkasso-Prüfung vorgemerkt`, { description: "Demo: keine Übergabe an ein Inkassounternehmen" })}>Inkasso prüfen</Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => { store.updateRechnung(r.id, { status: "bezahlt", bezahltAm: isoDay(new Date()) }); toast.success(`Rechnung ${r.nr} als bezahlt markiert`); }}>Als bezahlt markieren</Button>
                        </div>
                      </TD>
                    </TR>
                  ))}
                </Fragment>
              );
            })}
          </TBody>
        </Table>
      </CardContent>
    </Card>
  );
}
