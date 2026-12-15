---
name: AI Auto Innenreinigung – Verkaufsdemo
version: 1.0 (Demo, 15.12.2026)
colors:
  dark:            # Standard-Thema
    ground:    "#17191B"   # Graphit-Schwarz, Seitengrund
    tone:      "#202326"   # Tonstufe 1, trennt Abschnitte
    tone2:     "#2A2E32"   # Tonstufe 2, Konfigurator-Fläche, Eingabefelder
    text:      "#E6E8EA"   # Silberweiß
    secondary: "#A3A9AF"   # Silber, Nebentext
    accent:    "#D9894A"   # Kupfer (Signal-Orange des Gurtschloss-Lichts im Foto)
    on_accent: "#17191B"
    field:     "#C9CDD1"   # Farbfeld Silber (einmal pro Seite: Vorher-Nachher)
    on_field:  "#17191B"
    error:     "#F08A80"
  light:
    ground:    "#EEF0F1"
    tone:      "#E2E5E7"
    tone2:     "#D5D9DC"
    text:      "#16181A"
    secondary: "#4A5157"
    accent:    "#93501C"
    on_accent: "#FFFFFF"
    field:     "#2A2E32"
    on_field:  "#E6E8EA"
    error:     "#A3261B"
typography:
  family: "Archivo (variable, wdth 62–125, wght 400–800), selbst gehostet, Latin inkl. ä ö ü ß €"
  sizes:
    s:  "15px"                     # Hinweise, Bildnachweise – Minimum
    m:  "17px"                     # Fließtext, Felder (≥16px gegen iPhone-Zoom)
    l:  "21px"                     # Zwischenüberschriften, Optionstitel
    xl: "clamp(28px, 4vw, 40px)"   # Abschnittsüberschriften
    xxl: "clamp(40px, 7.2vw, 84px)" # Hero, Archivo wdth 75 / wght 750
  line_height: { text: 1.55, headings: 1.05 }
spacing:
  page_inline: "20px mobil, 32px ab 768px"
  section_block: "96px mobil, 144px Desktop"
  inner_max: "32px"
  measure: "62ch"
rounded: "0 – eckig. Einzige Ausnahme: keine. Auch der Slider-Griff ist ein Rechteck."
motion:
  properties: [transform, opacity]
  duration: "180ms"
  easing: "cubic-bezier(.2,.7,.2,1)"
  reduced_motion: "alle Übergänge aus"
---

# DESIGN.md – AI Auto Innenreinigung, Endenicher Straße 92, Bonn

## Idee

**Auf dieser Seite wird der Auftragszettel einer Innenreinigung in Bonn-Endenich zum Verkaufsgespräch.**

Ein Detailing-Betrieb verkauft Vertrauen in Handarbeit am Innenraum. Statt Sportwagen-Posen zeigt die Seite Leder in Makro-Nähe und einen Auftragszettel, der beim Ausfüllen des Konfigurators live mitwächst: Fahrzeugklasse, Zustand, Leistungen, Fotos. Am Ende steht keine Fantasiesumme, sondern eine fertig formulierte Anfrage, die der Betrieb sofort bepreisen kann.

Konkurrenztest: Ein beliebiger Aufbereiter könnte einen Preisrechner haben. Dieser Betrieb hat sich auf **Innenreinigung** spezialisiert (Name) und keine bestätigten Festpreise – also wird genau das Fehlen eines Preises zum ehrlichen Argument: „Sie bekommen einen Preis für Ihr Auto, nicht für ein Durchschnittsauto."

### Inventar (nur dieser Betrieb)
1. Name: AI Auto Innenreinigung – spezialisiert auf den Innenraum.
2. Adresse: Endenicher Straße 92, 53115 Bonn (Endenich, Nähe Innenstadt/Poppelsdorf).
3. Laut Verzeichnissen teilt sich die Adresse ein Waschpark-/Tankstellengelände (Knauber/Shell) – **Lage auf dem Gelände mit Kunde bestätigen**, sonst nicht erwähnen.
4. Keine eigene Website auffindbar (Recherche 15.12.2026) – Demo ist Erstauftritt.
5. Keine bestätigten Preise → Anfrage statt Rechner.
6. Keine verifizierten Bewertungen gefunden → keine Sterne, keine Zitate.
7. Zielgruppe Bonn: Pendler, Familien mit Kindersitzen, Hundebesitzer, Leasing-Rückgabe, Verkauf.
8. Sprache: Deutsch (Latin-Zeichensatz reicht).

## Farbe

Graphit statt Reinschwarz: `ground #17191B` ist das Leder im Schatten, `tone`/`tone2` die Kunststoffe. Silber `#A3A9AF` für Nebentext wie gebürstetes Aluminium. Einziger Akzent ist **Kupfer `#D9894A`** – abgeleitet vom orangefarbenen Gurtschloss-Licht im Hero-Foto, kein Neon. Akzent nur für den Hauptbutton, ausgewählte Optionen und die Trennlinie des Sliders.
Ein **Farbfeld** pro Seite: der Vorher-Nachher-Abschnitt steht auf Silber `#C9CDD1` – der einzige helle Moment im dunklen Thema.
Kontraste (berechnet): text/ground 15,0:1 · secondary/ground 7,6:1 · accent/ground 6,9:1 · on_accent/accent 6,9:1 · on_field/field 11,3:1. Hell: text/ground 16,1:1 · secondary/ground 7,2:1 · accent/ground 5,9:1.

## Schrift

Eine Familie: **Archivo** variabel. Überschriften schmal (wdth 75) und schwer (750) – wirkt wie Typenschild/Prägung, ohne Monospace. Fließtext wdth 100, wght 400. Keine Versalien, keine Sperrung, kein Kursiv-Akzentwort.

## Raster

- Mobil zuerst, eine Spalte, Außenrand 20 px. Ab 768 px Rand 32 px, ab 1100 px max. Inhaltsbreite 1240 px.
- Nachbarabschnitte wechseln das Layout: Hero (Bild rechts angeschnitten, Text links) → Argument (Text breit, Bildstreifen) → Konfigurator (zweispaltig: Schritte | mitwachsender Auftragszettel, mobil: Zettel als fixierte Leiste unten) → Vorher-Nachher (Farbfeld, Bild vollbreit) → Ablauf (Fließtext mit Bild links) → Kontakt/Anfahrt (Adresse groß).
- Abschnittsabstand 96/144 px, innen nie mehr als 32 px.

## Komponenten

- **Hauptbutton**: Kupferfläche, eckig, 17 px, wght 650, min. 48 px hoch. Ein Hauptbutton pro Bildschirm: „Angebot anfragen" (Hero), „Anfrage erstellen" (Konfigurator).
- **Optionen im Konfigurator**: native `input type=radio/checkbox` mit Label als ganze Zeile (keine Kartenreihen). Ausgewählt = Kupfer-Balken links (4 px) + Tonstufe 2. Fokus = 2 px Kupfer-Outline.
- **Auftragszettel**: Liste der Auswahl in Klartext, wächst live; Zähler „x von 4 Angaben". Kein Preis.
- **Foto-Upload**: `input type=file multiple accept=image/*`, max. 6 Bilder, Vorschau-Raster, Entfernen je Bild. Bilder bleiben im Browser (Demo).
- **Ergebnis**: generierter Anfrage-Text mit Anfrage-Nr., Buttons „Per E-Mail senden" (mailto) und „Text kopieren"; Fotos-Hinweis.
- **Vorher-Nachher-Slider**: `input type=range` (tastatur- und touchbedienbar) über zwei gestapelten Bildern, clip-path auf dem Vorher-Bild. Kennzeichnung direkt im Bild: „Vorher – digitale Simulation" / „Nachher – Beispielfoto (Unsplash)".
- **Formular**: echte Labels, Pflichtfelder mit „Pflicht", Fehlermeldung nennt das Feld und setzt den Fokus, Honeypot + Zeitprüfung (≥ 3 s), kein Captcha.

## Verbotsliste

Label-Zeile über Überschriften · Pillen-Badges · Nummerierung 01/02/03 oder „Schritt 2" · Reihen gleicher Karten · Icons in Kacheln · Karten in Karten · 1-px-Deko-Rahmen · Verläufe · Leuchten/Glow · Schatten auf ruhenden Elementen · Glas/backdrop-filter · Monospace · Versalien-Mikrolabels · Lila/Indigo · Neon · kursives/farbiges Einzelwort in Überschriften · große Kennzahl mit Mini-Label · Emoji · Deko-Formen · alles zentriert · Rundungen · Sportwagen-Außenaufnahmen · erfundene Preise, Bewertungen, Kundenzahlen, Siegel · das Wort „KI" im Verkaufstext.

## Prüfung

Playwright-Skript (`check.js`, außerhalb der Auslieferung) bei 1440 / 768 / 390 px, hell und dunkel: seitliches Scrollen, Überschriften ≤ 2 Zeilen, kein Text < 15 px, Kontrast ≥ 4,5:1, verbotene Stile (box-shadow, gradient, border-radius, monospace, uppercase, backdrop-filter, text-align: justify), Schrift geladen inkl. „äöüß€", JS-Fehler, kompletter Konfigurator-Durchlauf inkl. leerem Absenden, Extremwerten und Foto-Upload, Slider per Tastatur.

## Mit Kunde bestätigen

- [ ] **Leistungsliste** im Konfigurator (alle Einträge stehen in `LEISTUNGEN` mit `bestaetigt: false`). Vor Livegang streichen, was nicht angeboten wird.
- [ ] Fahrzeugklassen-Einteilung (Kleinwagen / Kompakt / Mittelklasse & Kombi / SUV & Van / Transporter).
- [ ] Telefon, E-Mail, WhatsApp, Öffnungszeiten – aktuell `[Platzhalter]`.
- [ ] Logo, Hausfarben, Schrift (abgeleitet, nicht vom Kunden).
- [ ] Echte Vorher-Nachher-Fotos aus dem Betrieb (ersetzen Simulation + Unsplash-Foto).
- [ ] Lage auf dem Gelände Endenicher Str. 92 (Waschpark?) und Parkhinweis.
- [ ] Ob Termin vor Ort, Hol- und Bringservice oder beides.
- [ ] Impressum / Datenschutz, Empfängeradresse für Anfragen, Versandweg für Fotos (Formular-Backend).

## Bildnachweis

Interieur-Foto: Unsplash (photo-1605437241278-c1806d14a4d9), Unsplash-Lizenz, in Ausschnitte zerlegt; Herstellerlogo nicht im Bildausschnitt der Hero-/Slider-Bilder. „Vorher" ist eine digitale Verschmutzungs-Simulation desselben Fotos und als solche gekennzeichnet.
