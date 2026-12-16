# Herzig Physiotherapie – Praxis-CRM (klickbare Demo)

Demo einer Praxisverwaltung für eine Physiotherapiepraxis. Kein Backend, kein Login. Alle Daten sind erfunden und werden beim Start im Browser erzeugt, relativ zum heutigen Datum.

## Starten

```bash
cd herzig-crm
npm install
npm run dev        # http://localhost:5173
```

Produktions-Build lokal prüfen:

```bash
npm run build
npm run preview    # http://localhost:4173
```

## Deploy auf Vercel

1. Repository bei Vercel importieren (vercel.com → Add New → Project).
2. **Root Directory:** `herzig-crm`
3. Framework Preset: **Vite** (wird automatisch erkannt). Build Command `npm run build`, Output Directory `dist`.
4. Deploy. Die Datei `vercel.json` leitet alle Pfade auf `index.html` um, damit Direktlinks wie `/patienten/p1` funktionieren.

Alternativ per CLI:

```bash
cd herzig-crm
npx vercel        # Vorschau
npx vercel --prod # Produktion
```

## Vorführpfad

1. **Übersicht** → „Neuer Patient“ → Vorname, Nachname, Geburtsdatum, Telefon, Kostenträger, DSGVO-Häkchen → „Patient anlegen“
2. Auf der Patientenseite „Verordnung erfassen“ → Arzt, ICD-10 (z. B. M54.5), Heilmittel KG, 10 Einheiten, Frequenz 2x wöchentlich. **Leitsymptomatik leer lassen** → „Verordnung speichern“ zeigt die Warnung. Leitsymptomatik wählen → speichern.
3. In der Verordnung „Serientermine erzeugen“ → Vorschau prüfen → „Serie anlegen“
4. **Dokumentation** → Termin „Dokumentieren“ → Kurznotiz, Schmerzskala, unterschreiben → speichern
5. **Abrechnung → Zuzahlung** → „Kassieren“ → „Zahlung buchen“ → Quittung (druckbar)
6. **Abrechnung → GKV** → abgeschlossene Verordnungen anhaken → „Sammelabrechnung erstellen“ → „An Abrechnungszentrum übermitteln“ (nach ca. 3 s Status „bezahlt“)
7. **Auswertungen** → Zeitraum umschalten

Oben rechts: Rolle umschalten (Praxisinhaber / Therapeut / Empfang) und „Demo zurücksetzen“. Änderungen bleiben im selben Browser-Tab auch nach einem Neuladen erhalten, bis zurückgesetzt wird.

## Technik

Vite, React 18, TypeScript, Tailwind CSS, Radix-UI-Komponenten im shadcn/ui-Stil, lucide-react, recharts.

- `src/data/` – Typen, Stammdaten (Therapeuten, Räume, Kostenträger, Preise, ICD-10), Generator für Mock-Daten
- `src/store/AppStore.tsx` – React Context mit allen Aktionen (In-Memory, gespiegelt in sessionStorage)
- `src/lib/rules.ts` – Fachlogik: Behandlungskosten, Zuzahlung (10 % + 15 € je Verordnung, Regel ab 01.01.2027), Verordnungs-Prüfung (Frist 28/14 Tage, Einheiten, Pflichtangaben)
- `src/pages/` – Module

## Was nur Demo ist

- SMS-Erinnerung, Zahlungslink, Übermittlung an das Abrechnungszentrum und Zahlungseingang sind simuliert (nur Statuswechsel und Hinweis).
- Praxisdaten (Inhaber, Anschrift, IK-Nummer, Bank) sind Platzhalter in eckigen Klammern. IK-Nummern der Kostenträger und Preise sind Beispielwerte.
- Umsatzhistorie und Auswertungen beruhen auf erzeugten Wochenwerten.
- Einstellungen sind nur eine Ansicht. Das Zugriffsprotokoll enthält Beispieleinträge.
