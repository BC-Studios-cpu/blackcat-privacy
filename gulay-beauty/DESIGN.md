---
brand: Gülay Beauty
ort: Bahnhofstraße 95, 53123 Bonn (Duisdorf)
status: Private Verkaufsdemo von SVBC Media – noindex, kein Formularversand
colors:
  light:
    bg: "#F3EDE4"        # Elfenbein (Grund)
    tone: "#E8DED1"      # Tonstufe für Flächenwechsel
    ink: "#2A1D17"       # Espresso (Schrift)   – Kontrast auf bg 14,6:1
    muted: "#5C4A3F"     # Nebenfarbe           – Kontrast auf bg 7,6:1
    accent: "#6E1F2B"    # Bordeaux             – Kontrast auf bg 9,9:1
    field: "#561722"     # Farbfeld (Beratung), Text darauf #F3EDE4 – 11,8:1
  dark:
    bg: "#17110E"
    tone: "#221915"
    ink: "#F1E8DC"
    muted: "#C4B3A3"
    accent: "#E2A9AF"
    field: "#4A121C"
typography:
  display: "Bodoni Moda (Google Fonts, variabel, opsz) – Wortlogo, Überschriften"
  text: "Jost (Google Fonts) – Fließtext, Bedienelemente"
  sizes: { hero: "clamp(52px, 11vw, 168px)", h2: "clamp(36px, 5.4vw, 76px)", h3: "clamp(24px, 2.6vw, 34px)", body: "17px", small: "15px" }
  zeichen: "ü, ö, ä, ß und Türkisch (ş, ğ, ı, İ, ç) – beide Familien decken Latin Extended ab"
spacing: { aussenrand: "max(5vw, 20px)", abschnitt: "clamp(96px, 14vw, 200px)", innen: "12–40px" }
rounded: "0 – alles eckig, keine Ausnahme"
motion:
  ui: "200 ms, ease-out, nur transform/opacity"
  szenen: "Hero-Reveal 1,4 s; scrollgebundene Szenen (GSAP ScrollTrigger + Lenis), kein Bounce"
  reduced: "prefers-reduced-motion: alle Szenen aus, Inhalte sofort sichtbar, kein Smooth-Scroll"
---

# Gülay Beauty – Designsystem der Demo

## Idee
**Auf dieser Seite wird der Faden der Fadentechnik zum Gestaltungsmittel.**
Threading – Haarentfernung mit einem einzigen gedrehten Baumwollfaden – ist die präziseste Handarbeit im
Angebot des Studios. Ein einzelner Bordeaux-Faden zieht sich als gezeichnete Linie durch die Seite: er spannt
sich im Hero unter dem Wortlogo, markiert die aktive Behandlung und verbindet am Ende Adresse und Termin.
Konkurrenztest: Ein Nagelstudio oder Day-Spa nebenan kann diesen Satz nicht übernehmen.

## Inventar (nur Gülay Beauty)
1. Name mit „ü“ – das Wortlogo setzt die Umlautpunkte als zwei Bordeaux-Punkte.
2. Bahnhofstraße 95, 53123 Bonn-Duisdorf.
3. Telefon 0178 1880694 (Fresha, Google-Profil).
4. Online-Buchung existiert bereits über Fresha.
5. Augenbrauen mit Fadentechnik (Fresha: „Eyebrow Threading“, „Threading“).
6. Haarentfernung / Waxing – ausdrücklich auch für Herren (Fresha: „Men's Waxing“).
7. Gesichtsbehandlung / Hautpflege (Fresha: „Facials & skincare“).
8. Make-up (Fresha).
9. Pediküre (Fresha).
10. Nageldesign / Modellage (Google-Profil: „Neu Modellage 50 €“, Auffüllen 35 €).
11. Lash Lifting & Augenbrauen (in einer Kundenbewertung auf friseurenet.de erwähnt).
12. Dienstag Ruhetag (laut einer der Quellen).

## Farbe
Elfenbein trägt die Seite, Espresso schreibt, Bordeaux setzt genau zwei Dinge: den Faden und die Handlung
(Buttons, aktive Zustände). Ein einziges Farbfeld pro Seite: die Beratung liegt vollflächig auf Bordeaux.
Abschnitte trennen sich durch die Tonstufe, nie durch Linien. Keine Verläufe, kein Gold, kein Glas.

## Schrift
Bodoni Moda mit optischer Größe – Didone-Kontrast wie im Kosmetikmagazin, im Display-Schnitt sehr fein.
Jost als ruhige geometrische Grotesk für Text. Satzschrift nie unter 15 px, Labels in normaler Schreibweise.
Keine kursiven oder eingefärbten Einzelwörter in Überschriften.

## Raster
12-Spalten-Raster, bewusst asymmetrisch: Bilder springen zwischen Spalte 1–7 und 6–12, Text steht im
Gegenlauf. Nachbarabschnitte haben nie dasselbe Layout. Mobile (390 px): eine Spalte, Bilder randabfallend.

## Komponenten
- **Wortlogo:** „Gülay“ in Bodoni Moda, Umlautpunkte als Bordeaux-Kreise, darunter „Beauty · Bonn-Duisdorf“ in Jost.
- **Button:** eckig, Espresso bzw. Bordeaux vollflächig, Text in Elfenbein, Hover nur unter `(hover: hover)`.
- **Behandlungswelten:** Liste großer Bodoni-Titel; Bildbühne sticky (Desktop links, Mobile oben).
- **Beratung:** drei Fragen als große Auswahlflächen, Ergebnis = echte Behandlung + ehrlicher Hinweis.
- **Terminanfrage:** Behandlung → Tag (Dienstag gesperrt) → Uhrzeit innerhalb der Öffnungszeiten → Kontakt → Zusammenfassung. Sendet nichts; verweist auf Fresha und Telefon.
- **FAQ:** native `<details>`.

## Verbotsliste
Label-Zeilen über Überschriften, Pillen-Badges, 01/02/03, Kartenraster, Icons in Kacheln, 1-px-Deko-Rahmen,
Verläufe, Goldtöne, Schatten auf ruhenden Elementen, Glas, Monospace, Versalien-Labels, Emoji,
erfundene Bewertungen/Siegel/Preise/Leistungen, „nahtlos“, „auf ein neues Level“.

## Bildsprache
Beispielfotos von Unsplash (freie Lizenz), als WebP lokal eingebettet. Auf der Seite gekennzeichnet:
„Beispielfotos – keine Arbeiten des Studios“. Vor Livegang durch eigene Aufnahmen aus dem Studio ersetzen.

## Prüfung
Playwright bei 1440 / 768 / 390 px, hell und dunkel: seitliches Scrollen, Zeilen pro Überschrift ≤ 2 (Hero
ausgenommen, bewusst gesetzt), Text ≥ 15 px, Kontrast ≥ 4,5:1, verbotene Stile, geladene Schriften inkl.
Türkisch, Konsolenfehler, Formularablauf (leer, Extremwerte, gültig).

## Mit Kunde bestätigen
- **Öffnungszeiten** – Quellen widersprechen sich:
  A) Mo 11:30–16:30, Di geschlossen, Mi–Sa 11:30–18:00 (in der Demo verwendet)
  B) Mo–Fr 11:30–18:00, Sa 11:30–16:30
- Vollständige Leistungsliste und Preise (Demo zeigt bewusst keine Preise).
- Lash Lifting (nur aus einer Bewertung bekannt) und Haarschnitte (auf Fresha gelistet, nicht übernommen).
- Name der Inhaberin, Geschichte, Sprachen (z. B. Türkisch) – in der Demo nicht behauptet.
- E-Mail-Adresse, Instagram, Impressum/Datenschutz.
- Echte Logo-/Markenfarben, falls vorhanden.
- Eigene Fotos des Studios und der Arbeiten.
