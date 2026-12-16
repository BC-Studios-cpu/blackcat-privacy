import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PRAXIS, preis } from "@/data/stammdaten";
import type { Patient, Verordnung, ZuzahlungZahlung } from "@/data/types";
import { datum, eur } from "@/lib/format";
import { zuzahlungAufschluesselung } from "@/lib/rules";

export default function Quittung({ vo, patient, zahlung, onClose }: { vo?: Verordnung; patient?: Patient; zahlung?: ZuzahlungZahlung; onClose: () => void }) {
  const open = !!(vo && patient && zahlung);
  const a = vo ? zuzahlungAufschluesselung(vo, patient) : undefined;
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent wide>
        <DialogHeader className="no-print">
          <DialogTitle>Quittung {zahlung?.quittungNr}</DialogTitle>
        </DialogHeader>
        {vo && patient && zahlung && a && (
          <div className="print-area rounded-md bg-white p-6 text-[15px] text-foreground">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <p className="text-lg font-semibold">{PRAXIS.name}</p>
                <p>{PRAXIS.inhaber}</p>
                <p>{PRAXIS.strasse}, {PRAXIS.plzOrt}</p>
                <p>IK {PRAXIS.ik}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold">Quittung Zuzahlung</p>
                <p>Quittungsnr. {zahlung.quittungNr}</p>
                <p>Datum {datum(zahlung.bezahltAm)}</p>
              </div>
            </div>
            <p className="mt-6">
              Von <strong>{patient.vorname} {patient.nachname}</strong>, geboren am {datum(patient.geburtsdatum)}, wurde die gesetzliche Zuzahlung für die folgende Verordnung entrichtet.
            </p>
            <table className="mt-4 w-full">
              <tbody>
                <tr><td className="py-1 text-muted-foreground">Verordnung</td><td className="py-1 text-right">{vo.nr}</td></tr>
                <tr><td className="py-1 text-muted-foreground">Heilmittel</td><td className="py-1 text-right">{preis(vo.heilmittel)?.bezeichnung ?? vo.heilmittel}</td></tr>
                <tr><td className="py-1 text-muted-foreground">Einheiten</td><td className="py-1 text-right">{vo.einheiten}</td></tr>
                <tr><td className="py-1 text-muted-foreground">Behandlungskosten</td><td className="py-1 text-right tabular-nums">{eur(a.kosten)}</td></tr>
                <tr><td className="py-1 text-muted-foreground">10 % Eigenanteil</td><td className="py-1 text-right tabular-nums">{eur(a.prozent)}</td></tr>
                <tr><td className="py-1 text-muted-foreground">Pauschale je Verordnung</td><td className="py-1 text-right tabular-nums">{eur(a.pauschale)}</td></tr>
                <tr className="border-t border-border"><td className="py-2 font-semibold">Gesamtbetrag</td><td className="py-2 text-right text-lg font-semibold tabular-nums">{eur(a.summe)}</td></tr>
                <tr><td className="py-1 text-muted-foreground">Zahlart</td><td className="py-1 text-right">{zahlung.zahlart}</td></tr>
              </tbody>
            </table>
            <p className="mt-6">Betrag dankend erhalten.</p>
            <div className="mt-12 w-64 border-t border-foreground/60 pt-1 text-sm text-muted-foreground">Datum, Unterschrift Praxis</div>
          </div>
        )}
        <DialogFooter className="no-print">
          <Button variant="outline" onClick={onClose}>Schließen</Button>
          <Button onClick={() => window.print()}><Printer />Drucken</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
