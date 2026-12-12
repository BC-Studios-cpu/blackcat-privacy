---
name: Pia's ModeWelt – Editorial-Demo
client: Pia's ModeWelt, Rochusstraße 216, 53123 Bonn-Duisdorf
agency: SVBC Media (private Verkaufsdemo, noindex)
colors:
  light:
    ground: "#f2ece2"      # Creme, Grundfläche
    tone: "#e6ddcf"        # Tonstufe für Flächenwechsel
    ink: "#171412"         # Schrift, fast schwarz, warm
    muted: "#5b524a"       # Nebenschrift (6,6:1 auf Creme)
    accent: "#6e1f2b"      # Bordeaux, Links/Hotspots (9,4:1 auf Creme)
    field: "#5a1823"       # Bordeaux-Farbfeld (Anfrage), Text Creme 11:1
    field-ink: "#f2ece2"
  dark:
    ground: "#15110f"
    tone: "#201a17"
    ink: "#efe7da"
    muted: "#b3a899"       # 8:1
    accent: "#dc96a0"      # helles Bordeaux für Text auf Dunkel (7,9:1)
    field: "#4a131c"
    field-ink: "#efe7da"
typography:
  display: "Bodoni Moda (Google Fonts), Fallback Didot, Georgia, serif"
  text: "Hanken Grotesk (Google Fonts), Fallback system-ui"
  sizes: { body: 17px, small: 15px, lead: "clamp(19px,1.6vw,22px)", h2: "clamp(38px,6vw,88px)", h1: "clamp(46px,9.5vw,148px)" }
  rule: "nichts unter 15 px; Umlaute und ß in beiden Familien vorhanden"
spacing:
  gutter: "max(5vw, 18px) + safe-area"
  section: "clamp(88px, 14vw, 200px)"
rounded: 0   # durchgehend eckig, wie ein Magazin
motion:
  properties: [transform, opacity]
  ui: "180–240 ms, cubic-bezier(.2,.7,.2,1), kein Bounce"
  scroll: "GSAP 3.12.5 + ScrollTrigger (scrub), Lenis 1.1.13 nur bei Maus/Trackpad"
  reduced: "prefers-reduced-motion: keine Skripte für Bewegung, alles sofort sichtbar"
---

# Idee

Pia's ModeWelt hat keinen Onlineshop und braucht keinen. Die Boutique gewinnt dort, wo ein Shop verliert: Stoff anfassen, Schnitt am eigenen Körper sehen, beraten werden. Deshalb wird die Seite zu einem **gedruckten Modemagazin, das an der Rochusstraße endet**. Jede Strecke (Editorial, Lookbook, Outfits) läuft auf dieselbe Handlung zu: *Nach Ähnlichem fragen* oder *vorbeikommen*.

Ideensatz: Auf dieser Seite wird **die Adresse Rochusstraße 216** zur **letzten Seite des Magazins**. Jede Strecke blättert dorthin.

Inventar (belegt): Name „Pia's ModeWelt“, Rochusstraße 216, 53123 Bonn, Stadtteil Duisdorf (Hardtberg), Branchenverzeichnis-Eintrag als Bekleidungsgeschäft. Alles andere (Sortiment, Marken, Öffnungszeiten, Telefon, Geschichte) ist **nicht belegt** und steht unten unter „Mit Kunde bestätigen“.

Interaktives Element: Klickbare Outfits mit Hotspots. Jedes Teil erklärt eine Kombinationsidee und füllt per Klick die Produktanfrage vor. Behauptet nie, dass das Teil vorrätig ist.

# Farbe

Creme als Papier, fast Schwarz als Druckfarbe, Bordeaux als einzige Akzentfarbe. Bordeaux erscheint als **ein** großes Farbfeld (Anfrage) und sonst nur punktuell: Hotspots, Fokus, Fortschrittslinie im Lookbook. Abschnitte trennen sich über Tonstufe (Creme → Tonstufe), nie über Linien. Dunkles Thema: dieselbe Idee bei Nacht, Bordeaux hellt für Text auf.

# Schrift

Bodoni Moda für Wortlogo und Überschriften (hoher Kontrast, Modemagazin), Hanken Grotesk für Text und Bedienung (ruhig, gut lesbar auf dem iPhone). Überschriften nie mehr als zwei Zeilen, Zeilenhöhe 1,0–1,05. Fließtext höchstens 62 Zeichen pro Zeile.

**Wortlogo:** „Pia’s“ in Bodoni Moda kursiv, klein und hochgestellt über dem „M“, darunter „ModeWelt“ in Bodoni Moda aufrecht mit enger Laufweite. Das große W bleibt sichtbar als Binnenmajuskel, wie im Namen der Boutique.

# Raster

12 Spalten ab 900 px, asymmetrisch belegt (7/5, 4/8, versetzte Bilder). Unter 900 px eine Spalte, Bilder randabfallend. Kein Abschnitt hat das Layout seines Nachbarn: Split-Hero → versetzte Editorial-Strecke → horizontales Band → Bühne mit Hotspots → Text neben Querformat → Bordeaux-Feld → Adresse als Typografie.

# Komponenten

- Kopfzeile fix, wird beim Scrollen cremefarben deckend (kein Blur, kein Schatten).
- Masken-Text: Zeile in `overflow:hidden`, Innenzeile fährt per `transform` ein.
- Bildmaske: Rahmen mit `overflow:hidden`, Bild skaliert 1,15 → 1 und verschiebt sich mit dem Scroll (Parallax).
- Lookbook: natives `overflow-x` mit `scroll-snap`, Pfeiltasten, Zurück/Weiter-Knöpfe, Fortschrittslinie (`scaleX`).
- Hotspots: 44-px-Knöpfe auf dem Bild, Detail daneben bzw. darunter auf dem iPhone.
- Formular: echte Labels, 17-px-Felder, Pflichtfelder markiert, Fehlermeldung mit Fokus, Honeypot und Zeitprüfung, keine Übermittlung.

# Verbotsliste

Label-Zeilen über Überschriften, Pillen-Badges, 01/02/03, Kartenreihen, Icons in Kacheln, Haarlinien als Deko, Verläufe, Leuchten, Schatten, Glas/Blur, Monospace, Versalien-Mikrolabels, einzelne farbige oder kursive Wörter in Überschriften, Emoji, Deko-Formen, gerundete Ecken, erfundene Marken, Preise, Bewertungen, Zitate oder Firmengeschichte.

# Prüfung

Playwright, Chromium bei 1440, 768 und 390 px (iPhone), hell und dunkel: seitliches Scrollen, Zeilen pro Überschrift ≤ 2, Text ≥ 15 px, Kontrast ≥ 4,5:1, verbotene Stile per `getComputedStyle`, geladene Schriften, Konsolenfehler, Formularablauf (leer, extrem lang, gültig).

# Mit Kunde bestätigen

- Öffnungszeiten, Telefonnummer, E-Mail.
- Sortiment (Damen/Herren, Größen, Stilrichtung) und ob Marken genannt werden sollen.
- Geschichte der Boutique, Porträt der Inhaberin, eigene Fotos von Laden und Ware.
- Ob es ein bestehendes Logo gibt. Das Wortlogo hier ist ein Vorschlag.
- Impressum und Datenschutz (Pflicht vor Veröffentlichung).
- Alle Fotos sind Symbolbilder von Unsplash und zeigen nicht das Sortiment.
