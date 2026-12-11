---
project: Änderungsschneiderei Fard – Website-Demo
owner: SVBC Media (private Verkaufsdemo, noindex)
colors:
  light:
    ground:    "#EFE8DD"   # Nessel, ungebleichte Baumwolle
    tone:      "#E3D8C8"   # zweite Stofflage, trennt Flächen
    ink:       "#262523"   # Anthrazit, Fließtext 14,6:1 auf ground
    secondary: "#5A534B"   # Nebentext 6,9:1 auf ground
    accent:    "#34432F"   # Lodengrün, Hauptbutton, Beige darauf 9,7:1
    field:     "#2A2927"   # Farbfeld Standort (Werkbank)
    chalk:     "#F7F3EC"   # Auftragszettel / Papier
  dark:
    ground:    "#1D1C1A"
    tone:      "#272523"
    ink:       "#EDE6DA"   # 14:1
    secondary: "#BDB4A7"   # 8,6:1
    accent:    "#B7C6A6"   # Button-Grund, Text #1D1C1A darauf 10:1
    field:     "#121110"
    chalk:     "#2E2B28"
typography:
  display: "Cormorant Garamond" 500/600 (Überschriften, Zettel, Kapitel)
  text: "Manrope" 400/500/600 (Fließtext, Bedienung)
  sizes: { small: 16px, body: 18–19px, lead: 26–32px, h2: clamp(40px,5.6vw,84px), hero: clamp(54px,7.2vw,124px) }
  minimum: 16px – Zielgruppe schließt ältere Kundschaft ein
  language: Deutsch inkl. ä ö ü ß, Gänsefüßchen „ “
spacing:
  page-x: clamp(20px, 5vw, 32px) mobil bis 5vw desktop
  section: clamp(80px, 12vw, 160px)
  inside: max 48px
rounded: 0 – eckig wie ein Zuschnitt. Keine Ausnahme.
motion:
  properties: [transform, opacity, stroke-dashoffset]
  duration: 180–240ms für Interaktion, 700–900ms einmalig für Linien und Enthüllung
  easing: cubic-bezier(.2,.7,.2,1), kein Bounce
  reduced-motion: alles statisch, Linien sofort vollständig, kein Parallax
---

# Version 2 (11.12.2026)

Aufbau nach dem Vorbild der Goldschmiede-Demo (Kurth): dunkler Editorial-Hero mit
Bildenthüllung, helle Werkstatt-Collage mit Parallax, dunkle horizontale Leistungsgalerie
(auf Desktop beim Scrollen gepinnt, GSAP) mit Detail-Dialog, Reiter „Was fehlt Ihrem
Stück?“ mit Bildwechsel, Auftragszettel, mitlaufender Ablauf mit Bildbühne, Fragen,
Besuch mit Live-Öffnungsstatus und Rückrufformular, großes „Fard“ im Fuß.
Farben jetzt Nessel/Anthrazit/Messing (#8A6C3C hell, #C9AE7C dunkel); Lodengrün entfällt.
Schnittlinien gestrichelt: Logo, Kapitel, Reiter, Zettelkante, Ablauf-Spalte, Fußzeile.

# Idee

**Auf dieser Seite wird der Auftragszettel aus der Rochusstraße 235 zum Gestaltungsmittel.**
Wer eine Änderung braucht, stellt sich auf der Seite den eigenen Zettel zusammen:
Kleidungsstück, was zu tun ist, was man mitbringen sollte. Der Zettel sieht aus wie ein
Schneiderzettel mit Schnittlinie und lässt sich kopieren oder am Telefon vorlesen.
Konkurrenztest: Der Zettel trägt Adresse, Telefon und Öffnungszeiten genau dieses Ladens
und rechnet live, ob gerade geöffnet ist (inkl. Mittagspause 13–14 Uhr). Ein anderer
Betrieb hätte andere Zeiten, eine andere Straße, einen anderen Zettel.

Die Schnittmuster-Linie ist das zweite Mittel: gestrichelte Schnittkante mit Passzeichen,
die sich beim Scrollen zeichnet. Sie steht nur dort, wo sie etwas trennt oder verbindet
(Hero-Unterkante, Ablauf, Auftragszettel) – nie als bloße Zierlinie.

# Inventar (nur dieser Betrieb)

1. Rochusstraße 235, 53123 Bonn-Duisdorf
2. Telefon 0228 62 38 10
3. Mo–Fr 9:00–13:00 und 14:00–18:30, Sa 9:00–13:00 (Gelbe Seiten, abgerufen 11.12.2026)
4. Mittagspause 13–14 Uhr – wichtig für Kundschaft, die zu Fuß kommt
5. Samstagvormittag geöffnet
6. Rochusstraße = Einkaufsstraße in Duisdorf, Kundschaft aus der Nachbarschaft
7. Keine eigene Website, keine Online-Bewertungen vorhanden (Stand Recherche)
8. Im Verzeichnis unter dem Namen „Modeschatulle Änderungsschneiderei“ geführt
9. Änderungsschneiderei, kein Maßatelier: alltägliche Kleidung, faire Erwartung

# Farbe

Nessel-Beige als Grund, eine dunklere Stofflage trennt Abschnitte. Anthrazit trägt Text.
Lodengrün ist der einzige Akzent und nur für die eine Hauptaktion je Bildschirm. Das
Farbfeld (Anthrazit, volle Breite) gehört dem Standort-Abschnitt: dort, wo man den Laden
findet. Keine Verläufe, kein Leuchten, keine Schatten auf ruhenden Elementen.

# Schrift

Source Serif 4: klassische Buchschrift mit optischen Größen – in großen Graden elegant,
in 19 px Fließtext kräftig genug für schlechtere Augen. Eine Familie, normaler Schnitt
und halbfett. Keine Kursiv-Hervorhebung einzelner Wörter, keine Versalien-Labels.

# Raster

Mobil eine Spalte. Ab 900 px zwölf Spalten, Inhalt max. 1200 px. Nachbarabschnitte
wechseln das Layout: Vollbild-Hero → zweispaltige Liste → Werkbank mit Zettel →
Bild links/Text rechts (Editorial) → horizontale Schnittlinie (Ablauf) → einspaltige
Fragen → Farbfeld Standort.

# Komponenten

- Hauptbutton: Lodengrün, eckig, min. 52 px hoch, Text nach Handlung benannt.
- Auswahl-Knöpfe: Text statt Icons, 52 px Ziel, gewählter Zustand = gefüllte Fläche + Häkchen-Strich (SVG-Linie, kein Icon-Font).
- Auftragszettel: Papierfläche (chalk) mit gestrichelter Schnittkante und Lochung.
- Fragen: native `<details>`, große Klickfläche, Plus-Strich aus zwei Linien.
- Öffnungsstatus: Text („Jetzt geöffnet – bis 13:00, danach Mittagspause“).

# Verbotsliste

Label-Zeile über Überschriften, Pillen-Badges, 01/02/03, Kartenraster, Icon-Kacheln,
Karten in Karten, Verläufe, Glas, Schatten in Ruhe, Monospace, Versalien-Mikrolabels,
Lila, Neon, kursives Hervorhebungswort, Emoji, Deko-Formen, erfundene Preise,
Bearbeitungszeiten, Bewertungen, Mitarbeiter oder Kundenarbeiten.

# Prüfung

Playwright, Chromium headless, 1440 / 768 / 390 px, hell und dunkel: seitliches Scrollen,
Überschriften ≤ 2 Zeilen, kein Text < 16 px, Kontrast ≥ 4,5:1, verbotene Stile per
getComputedStyle, Schrift geladen inkl. „ß“, Konsole fehlerfrei, Auswahl- und
Formularablauf (leer, lang, gültig).

# Mit Kunde bestätigen

- **Name:** Brief nennt „Änderungsschneiderei Fard“, Gelbe Seiten führt an derselben
  Adresse „Modeschatulle Änderungsschneiderei“. Klären, welcher Name auf die Seite gehört.
- **Leistungsliste:** öffentlich nicht dokumentiert. Die Seite zeigt typische Arbeiten einer
  Änderungsschneiderei; mit Inhaber Punkt für Punkt abgleichen und streichen/ergänzen.
- **Öffnungszeiten** und Feiertagsregelung bestätigen.
- **Termin nötig?** Unbekannt – Seite empfiehlt daher vorherigen Anruf.
- **Zahlungsarten, Barrierefreiheit des Ladens (Stufe am Eingang?)** – unbekannt, nicht genannt.
- **Fotos:** Stockfotos (Unsplash-Lizenz). Später durch eigene Fotos aus der Werkstatt ersetzen.
- **Impressum / Datenschutz:** Pflichtangaben des Inhabers fehlen.
- Logo und Hausfarben existieren nach Recherche nicht; Farben hier sind abgeleitet.
