---
project: Aria Skin Care – Website-Relaunch (private Demo, noindex)
colors:
  light:
    bg: "#F6F3EE"        # warmes Weiß (Grund)
    tone: "#E8E1D6"      # Naturstein (Tonstufe für Flächen)
    ink: "#2A211C"       # Espresso (Schrift)
    muted: "#5F534A"     # Nebenschrift, 7.0:1 auf bg
    accent: "#46604C"    # Salbeigrün, 6.1:1 auf bg – Links, aktive Zustände, Hauptbutton
    field: "#2E4234"     # tiefes Grün, das eine Farbfeld der Seite (Berater)
    on-field: "#EEF0E8"  # Text auf field, 10:1
  dark:
    bg: "#16120F"
    tone: "#221C17"
    ink: "#F0E9DF"
    muted: "#BBAE9F"
    accent: "#A3BFA6"
    field: "#24342A"
    on-field: "#EEF0E8"
typography:
  display: "Fraunces, Georgia, serif"   # opsz 9–144, Gewicht 340–420, Latin-Ext (ä ö ü ß €)
  text: "Manrope, system-ui, sans-serif" # 400/500/600
  sizes: [15px, 17px, 22px, "clamp(34px, 5vw, 56px)", "clamp(46px, 9vw, 120px)"]
  body-line-height: 1.6
  display-line-height: 1.02
spacing:
  gutter: "clamp(20px, 4vw, 32px)"
  section: "clamp(112px, 16vw, 200px)"
  max-width: 1320px
rounded: 0            # eckig, überall
motion:
  ui: "transform/opacity, 180–240 ms, cubic-bezier(.2,.7,.2,1)"
  scroll: "GSAP + ScrollTrigger (scrub), Lenis smooth scroll"
  reduced: "prefers-reduced-motion: alle Reveals sofort sichtbar, kein Pin, kein Parallax, Lenis aus"
---

# DESIGN.md – Aria Skin Care, Bonn-Duisdorf

## Idee

**Auf dieser Seite wird das Behandlungsprotokoll des Studios – Reinigung, Hydration, Glow; Millimeterarbeit beim Plasma Pen – zur Bildsprache: Makrofotografie, die beim Scrollen näher heranfährt, und eine Typografie, die sich wie ein Befundbogen ordnet, aber nach Haut und Stein aussieht.**

Konkurrenztest: Ein beliebiges Bonner Kosmetikstudio hat weder die Kombination Plasma Pen + Aqua Facial in fünf Stufen + Sugaring an der Rochusstraße noch diese Preisstruktur. Der Berater rechnet ausschließlich mit Arias echten Leistungen und Preisen.

## Inventar (was nur Aria hat)

1. Standort Rochusstraße 202, 53123 Bonn-Duisdorf (Wohn- und Geschäftsstraße, kein Innenstadt-Studio).
2. Aqua Facial in fünf Stufen: Classic, 70-Min-Behandlung, Acne Special, Anti Aging, Luxus.
3. Plasma Pen mit sieben Indikationen von Unterlid bis Gesicht & Hals (bis 1.199 €).
4. Kombination „Deep Detox & Glow" (Aqua Facial + Dermaplaning, 149 €).
5. Waxing *und* Sugaring – beide Methoden, Paketpreise für Stammkundinnen auf Anfrage.
6. BioRePeel und Microneedling im Angebot (Preise nicht öffentlich bestätigt).
7. Bezahlung direkt nach der Behandlung, bar oder EC (AGB).
8. Online-Buchung über eigene Buchungsseite (aria-skincare.de/book-online).
9. Inhaberin laut Recherche: Nafiseh Koopmann – Einzelstudio, eine Ansprechpartnerin.

## Farbe

Warmes Weiß als Grund, Naturstein als einzige Tonstufe, Espresso für Schrift. Salbeigrün nur für Handlung (Hauptbutton, aktiver Zustand, Links). **Ein** Farbfeld: der Behandlungsberater sitzt komplett auf tiefem Grün – der Moment, in dem die Seite „mit einem spricht". Kein Gold, keine Verläufe, keine Schatten. Dunkles Thema = dieselbe Idee am Abend: Espresso-Schwarz, Steintöne werden Tabak.

## Schrift

Fraunces (Serife mit Charakter, weiche Optik bei großen Graden, opsz-Achse) für Überschriften und Preise; Manrope für Fließtext, Formulare, Tabellen. Fünf Größen, nichts unter 15 px. Überschriften höchstens zwei Zeilen, nie ein einzelnes Wort kursiv oder farbig. Labels in Satzschreibung, keine Versalien-Mikrolabels.

## Raster

12 Spalten, asymmetrisch: Text steht meist auf Spalten 1–5, Bild ragt von 6 bis an den Rand (bleed). Nachbarabschnitte wechseln das Layout (Bild rechts → Liste links mit Sticky-Bild → Vollbild-Makro → Farbfeld → Text links/Fläche rechts → Tabelle → Akkordeon → Zweispalter). Abschnitte werden durch Tonstufen getrennt, nie durch Linien.

## Abschnitte & Inhalte (Text zuerst)

1. **Hero** – H1 „Haut, präzise behandelt." Unterzeile: „Aqua Facial, Plasma Pen, Dermaplaning und sanfte Haarentfernung – in Bonn-Duisdorf, Rochusstraße 202." Hauptbutton „Termin wählen", Textlink „Passende Behandlung finden". Bild: Bernsteinpipette mit Palmschatten, maskiertes Reveal + langsamer Zoom.
2. **Behandlungen** – sticky Bild links, Liste rechts (Desktop); auf dem Handy aufklappbare Liste mit Bild je Eintrag. Sechs Einträge: Aqua Facial, Dermaplaning, Plasma Pen, BioRePeel, Microneedling, Sugaring & Waxing. Je ein Satz, „ab"-Preis, Link zur Preisliste.
3. **Editorial** – gepinntes Makrobild (Tiegel auf Stein), skaliert beim Scrollen von 70 % auf Vollbild; drei Sätze laufen durch: „Porentiefe Reinigung." / „Hydration." / „Frischer Glow." (Wortlaut der Original-Aqua-Facial-Seite). Zweites Editorial: Eukalyptus-Pipette mit Parallax, Text zum Plasma Pen ohne Ergebnisversprechen.
4. **Behandlungsberater** (Farbfeld) – vier Fragen: Ziel, Erfahrung, Interesse, Budget. Ergebnis: 2–3 passende Leistungen aus der Preisliste mit Preis und Dauer + Hinweis „Unverbindliche Orientierung, keine Diagnose. Ob eine Behandlung für Ihre Haut geeignet ist, klärt das persönliche Gespräch im Studio." Zurück-Button, Neu starten, Fortschritt als Text („Frage 2 von 4").
5. **Studio** – „Ein Studio. Eine Ansprechpartnerin." Kurztext zu Nafiseh Koopmann (nur belegte Fakten), Porträtfläche als Platzhalter (Steinfläche, „Porträt folgt").
6. **Preise** – vollständige Liste nach Kategorie, Abweichungen markiert.
7. **FAQ** – nur aus belegten Fakten (AGB, Buchungsweg, Pakete, Methodenunterschied allgemein, Rolle des Beraters).
8. **Termin & Kontakt** – Adresse, Link zur Original-Buchungsseite, Demo-Anfrageformular (sendet nichts, sagt das).

## Bestätigte Preise (Stand Recherche 12.12.2026, Quelle aria-skincare.de)

| Leistung | Dauer | Preis |
|---|---|---|
| Aqua Facial Classic | 50 Min. | auf Anfrage |
| Aqua Facial (Signature) | 70 Min. | 129 € |
| Aqua Facial Acne Special | 70 Min. | 169 € |
| Aqua Facial Anti Aging | 70–80 Min.* | 179 € |
| Aqua Facial Luxus Treatment | 80 Min. | 199 € |
| Zusatz Hals & Dekolleté | 20 Min. | 39 € |
| Dermaplaning Classic | ca. 50 Min. | 89 € |
| Deep Detox & Glow (Aqua Facial + Dermaplaning) | – | 149 € |
| Plasma Pen Oberlidstraffung | ca. 60 Min. | ab 359 € |
| Plasma Pen Unterlidstraffung | ca. 60 Min. | ab 159 € |
| Plasma Pen Lippenfalten | – | ab 209 € |
| Plasma Pen Mundwinkelfalten | – | ab 159 € |
| Plasma Pen Gesichtsstraffung komplett | ca. 90 Min. | 789 € |
| Plasma Pen Gesichts- & Halsstraffung | ca. 120 Min. | 1.199 € |
| BioRePeel | – | auf Anfrage |
| Microneedling | – | auf Anfrage |
| Waxing Bikini klassisch | – | 26 € |
| Waxing Bikini komplett | – | 49 € |
| Beine komplett | – | 34 € |
| Oberschenkel | – | 24 € |
| Unterschenkel | – | 24 € |
| Achseln | – | 21 €* (Buchungsseite: 16 €) |
| Unterer Rücken | – | 24 €* (Buchungsseite: 28 €) |
| Schultern | – | 28 €* (Buchungsseite: 38 €) |

\* Abweichung zwischen Leistungsseite und Buchungsseite – mit Kundin bestätigen. „Classic"-Name der 70-Min-Behandlung abgeleitet.

## Komponenten

- Hauptbutton: Salbeigrün-Fläche, Text bg-Farbe, eckig, 52 px hoch, Hover (nur `hover:hover`) verschiebt Pfeil 4 px.
- Textlink: Unterstreichung 1 px offset 4 px, nur bei Links (funktional, keine Deko).
- Behandlungsliste: große Fraunces-Zeilen, aktive Zeile Espresso, inaktive muted.
- Berater-Optionen: große tippbare Zeilen (min 56 px) auf dem Grünfeld, gewählt = helle Fläche mit dunkler Schrift.
- Preistabelle: Zeilen mit Tonstufe im Wechsel, keine Rahmen.
- Akkordeon: `<details>`/`<summary>`, Plus dreht 45°.
- Formular: echte Labels, 16 px+, Pflichtfelder markiert, Fehler nennen das Feld und setzen Fokus, Honeypot, keine Übermittlung.

## Verbotsliste

Label-Zeile über Überschriften, Pill-Badges, 01/02/03, Kartenraster, Icons in Kacheln, Karten in Karten, Deko-Linien, Verläufe, Goldtöne, Glas/Blur, Schatten auf ruhenden Elementen, Monospace, Versalien-Labels, Emoji, kursives/farbiges Einzelwort in der Überschrift, erfundene Bewertungen, Zertifikate, Vorher-Nachher, Heilversprechen, „nahtlos", „auf ein neues Level", Gesichter aus Stockfotos.

## Bilder

Unsplash-Lizenz (frei nutzbar), ohne Gesichter, ohne erkennbare Fremdmarken: Bernsteinpipette mit Palmschatten (hero), Tiegel auf Stein (stone), Pipette mit Eukalyptus (eucalyptus), weiße Pipette auf Marmor (marble), Hände mit Pipette dunkel (dropper), Blattstruktur (leaves), Hände mit Serum (hands). Illustrativ – keine Studiofotos, keine Ergebnisse. Für Livegang durch eigene Studiofotografie ersetzen.

## Prüfung

Playwright: 390 / 768 / 1440 px, hell + dunkel. Kein horizontales Scrollen, Überschriften ≤ 2 Zeilen, Text ≥ 15 px, Kontrast ≥ 4,5:1, keine verbotenen Styles, Fonts geladen, keine JS-Fehler, Berater komplett durchklicken, Formular leer/extrem/gültig.

## Mit Kunde bestätigen

- Inhaberin Nafiseh Koopmann (Name, Schreibweise, Qualifikationen, Porträt).
- Markenname „Aria Skin Care" vs. „Aria Body & Soul".
- Telefon, E-Mail, Öffnungszeiten, Impressumsangaben (nicht öffentlich auffindbar in der Recherche).
- Preise mit * und alle „auf Anfrage", Dauer Anti Aging.
- Logo, Originalfarben, Originalschrift (Website war aus der Sandbox nicht direkt abrufbar; Palette ist abgeleitet).
- Verwendete Wirkstoff-/Produktlinien.
- Stornobedingungen.
