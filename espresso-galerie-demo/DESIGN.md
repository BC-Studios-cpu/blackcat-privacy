---
name: Espresso Galerie · Werkstattsystem (Verkaufsdemo SVBC Media)
status: Lösungsvorschlag, keine Bestandsaufnahme
colors:
  light:
    ground:   "#F4EFE7"   # Creme, Seitengrund
    tone:     "#E9E1D5"   # Tonstufe für Flächen/Zeilen
    tone2:    "#DDD3C4"   # zweite Tonstufe (aktive Zeile, Eingabefelder)
    text:     "#211814"   # Espresso-Schwarz
    muted:    "#5C534C"   # Nebenfarbe Anthrazit-Braun (7,0:1 auf ground)
    accent:   "#6A3A22"   # Espresso-Braun, Handlungen (8,9:1 auf ground)
    field:    "#241A15"   # Farbfeld: Röstbraun, Hero + Werkstattbeleg
    onField:  "#F1E8DC"
    steel:    "#8E9296"   # Edelstahl, nur Flächen/Balken, nie Text auf Creme
    ok:       "#2F5D3A"
    warn:     "#8A4B0F"
  dark:
    ground:   "#15110E"
    tone:     "#1F1915"
    tone2:    "#2A221D"
    text:     "#EFE7DC"
    muted:    "#B5AA9E"
    accent:   "#D3A577"   # Crema
    field:    "#0E0B09"
    onField:  "#F1E8DC"
    steel:    "#6E7276"
    ok:       "#8CC79A"
    warn:     "#E2A866"
typography:
  family: "Archivo"      # Grotesk mit Breitenachse, Werkzeug-/Industrieanmutung, deckt ä ö ü ß €
  fallback: "system-ui, -apple-system, 'Segoe UI', sans-serif"
  numerals: "tabular-nums für Auftragsnummern, Preise, Tabellen"
  sizes: { s: 15px, m: 17px, l: 22px, xl: "clamp(30px,4vw,44px)", display: "clamp(44px,8vw,104px)" }
  weights: { regular: 400, medium: 560, bold: 720 }
  display: "Archivo bei font-stretch 112%, Laufweite -0.02em"
spacing:
  gutter: { mobile: 20px, desktop: 32px }
  section: { mobile: 88px, desktop: 144px }
  inner: [8, 12, 16, 24, 40]
rounded: 0               # eckig. Entschieden einmal, gilt für alles.
motion:
  properties: [transform, opacity]
  duration: 200ms
  easing: "cubic-bezier(.2,.7,.2,1)"
  reveal: "translateY(24px) → 0, opacity 0 → 1, einmalig per IntersectionObserver"
  reduced: "prefers-reduced-motion: keine Bewegung, nur sofortige Anzeige"
---

# Idee

Die Espresso Galerie repariert seit 1984 in Duisdorf Siebträger und Vollautomaten. Was in einer
solchen Werkstatt jeden Tag über den Tresen geht, ist der **Reparaturschein**: eine Nummer, ein Gerät,
ein Fehler, ein Name. Ideensatz:

> Auf dieser Seite wird der Werkstatt-Reparaturschein zum Gestaltungsmittel: jede Ansicht, vom
> Kundenportal bis zum Dashboard, ist ein Beleg mit großer Auftragsnummer, der sich über den Ablauf füllt.

Konkurrenztest: Ein Café ohne Werkstatt hat keinen Schein; ein Elektronikmarkt hat Tickets, aber
keine 40 Jahre Siebträger und keine Marken wie La San Marco, La Cimbali oder La Pavoni am Tresen.

Interaktives Kernelement: Der Kunde bekommt am Ende der Annahme seinen Schein mit Nummer
(`EG-26-xxxx`), und genau dieser Schein taucht sofort im Werkstatt-Dashboard auf.

## Inventar (aus Branchenverzeichnissen, mit Kunde bestätigen)

1. Gegründet 1984.
2. Am Burgweiher 15, 53123 Bonn-Duisdorf.
3. Werkstatt für Siebträger, Vollautomaten, Mühlen.
4. Marken laut Verzeichnis: Jura, Saeco, De'Longhi, Gaggia, Bezzera, La San Marco, La Cimbali, La Pavoni, Mahlkönig.
5. Eigener Kaffee/Bio-Kaffeespezialitäten, Segafredo/M-Caffè im Sortiment.
6. Kurze Öffnungszeiten (Verzeichnis: Mo–Fr 9:30–13:00, Sa 9:30–12:30) → digitale Annahme entlastet genau diese Zeit.
7. Kunden aus Bonn und Köln.
8. Bestehender Onlineshop bleibt unberührt.

# Farbe

Creme als Grund, Tonstufen statt Linien. Espresso-Braun ausschließlich für Handlungen.
**Ein Farbfeld pro Ansicht**: Röstbraun (`field`) für Hero und den Reparaturschein.
Edelstahl-Grau nur als Fläche (Fortschrittsbalken, Statusbalken), nie als Schriftfarbe auf Creme.
Kein Lila, kein Verlauf, kein Leuchten, keine Terrakotta.

# Schrift

Eine Familie: Archivo. Große, breit laufende Display-Größe für Nummern und Überschriften
(Anmutung Typenschild an einer Maschine). Alle Zahlen tabellarisch. Nichts unter 15 px.
Keine Versalien-Labels, kein Monospace.

# Raster

Mobil einspaltig, 20 px Rand. Desktop 12 Spalten, 32 px Rand, max. 1320 px.
Nachbarabschnitte wechseln das Layout (Vollbild-Foto → Text links/Bild rechts → Liste → Farbfeld).
Dashboard: Seitenleiste 248 px + Arbeitsfläche; mobil Navigationsleiste unten.

# Komponenten

- **Schein (Beleg):** Farbfeld, Auftragsnummer in Display-Größe, Gerät, Status, Datum. Ecken eckig.
- **Button:** gefüllt Espresso-Braun, Text Creme, Höhe 48 px, benannt nach Handlung.
  Sekundär: Tonstufe-Fläche, kein Rahmen.
- **Eingabe:** Fläche `tone2`, kein Rahmen, 17 px Schrift (kein iOS-Zoom), Fokus = 2 px Akzent-Outline.
- **Tabellenzeile:** abwechselnd nichts/`tone`, aktive Zeile `tone2`. Keine Rahmenlinien.
- **Statusmarke:** Text + 10 px Quadrat in Statusfarbe davor. Keine Pille.
- **Fortschritt der Annahme:** Edelstahl-Balken, darunter Name der aktuellen Etappe. Keine „Schritt 3 von 8".

# Verbotsliste

Label-Zeile über Überschriften · Pillen-Badges · 01/02/03-Nummerierung · Reihen gleicher Karten ·
Icons in Kacheln · Karten in Karten · Haarlinien als Deko · Verläufe · Schatten auf ruhenden Elementen ·
Glas · Monospace · Versalien-Mikrolabels · Lila · ein Wort der Überschrift farbig · Emoji ·
Deko-Formen · alles zentriert · gestrichelte Platzhalter · erfundene Bewertungen oder Kundenzahlen.

# Texte

- Ein Hauptbutton pro Bildschirm: „Reparatur anmelden", „Status abfragen", „Anfrage absenden".
- Umsatzansicht trägt sichtbar „Beispieldaten" im Titel.
- Jede Ansicht trägt den Demo-Hinweis: Verkaufsdemo SVBC Media, Lösungsvorschlag, fiktive Daten.
- Keine Behauptung, die Espresso Galerie habe heute kein vergleichbares System.

# Prüfung

Playwright, Chromium, 1440/768/390 px, hell und dunkel: kein seitliches Scrollen, Überschriften
≤ 2 Zeilen, kein Text < 15 px, Kontrast ≥ 4,5:1, keine box-shadow/gradient/border-radius/monospace/
uppercase, Archivo geladen inkl. ä ö ü ß €, keine JS-Fehler, Annahmeformular leer/extrem/gültig.

# Mit Kunde bestätigen

- Logo, echte Hausfarben und Schrift der Espresso Galerie (Website war aus der Arbeitsumgebung nicht abrufbar; Farben hier abgeleitet).
- Markenliste, Öffnungszeiten, Telefonnummer.
- Echte Fotos von Laden und Werkstatt (Demo nutzt freie Unsplash-Fotos).
- Preise/Pauschalen (Demo nutzt Beispielpreise).
