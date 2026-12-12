---
name: Ink Art Design – Relaunch-Demo (SVBC Media, privat, noindex)
colors:
  ink: "#0C0B0A"          # Grund, tiefes Schwarz mit warmem Stich
  ink-2: "#171513"        # Tonstufe für Flächenwechsel
  ink-3: "#221F1C"        # zweite Tonstufe (Konfigurator-Felder)
  bone: "#EDE9E1"         # gebrochenes Weiß: Schrift auf Schwarz, Farbfeld hell
  ash: "#A39D93"          # Nebenschrift auf Schwarz (Kontrast 7,4:1 auf ink)
  ash-on-bone: "#5E5952"  # Nebenschrift auf bone (5,9:1)
  accent: "#E5412A"       # Zinnober: Nadelstich, Fokus, aktive Zustände (4,8:1 auf ink)
  accent-on-bone: "#B32E1A" # Akzent auf hellem Feld (5,2:1)
  field: "#E5412A"        # das eine Farbfeld der Seite (Standortwahl-Übergang)
  dark-theme: identisch   # Marke ist nachtaktiv; data-theme light/dark ändern nichts
typography:
  family: "Archivo (Google Fonts, variabel: wght 300–900, wdth 62–125)"
  fallback: "'Arial Narrow', Arial, sans-serif"
  display: "clamp(4.5rem, 17vw, 17rem) / 0.82, wght 850, wdth 62, letter-spacing -0.02em"
  h2: "clamp(2.6rem, 8vw, 7.5rem) / 0.9, wght 800, wdth 70"
  h3: "clamp(1.5rem, 3vw, 2.25rem) / 1.05, wght 700, wdth 85"
  body: "17px / 1.55, wght 400, wdth 100 (mobil 16px)"
  small: "15px / 1.45, wght 500, wdth 100"   # kleinste Größe überhaupt
  sprachen: "Deutsch (ä ö ü ß) – Archivo deckt Latin Extended ab"
spacing:
  gutter: "clamp(16px, 4vw, 32px)"
  section: "clamp(112px, 18vw, 240px)"
  max: "1440px Raster, Text max. 62ch"
rounded: "0 – alles eckig. Einzige Ausnahme: der Cursor-Punkt (Kreis)."
motion:
  ui: "transform/opacity, 180–240ms, cubic-bezier(.2,.7,0,1), kein Bounce"
  reveals: "maskierte Zeilen (overflow hidden, translateY 105% → 0), 900ms, gestaffelt 70ms"
  scroll: "GSAP 3.12.5 + ScrollTrigger (cdnjs), Lenis 1.1.x (unpkg) nur Desktop mit hover:hover"
  reduced: "prefers-reduced-motion: alle Reveals sofort sichtbar, keine Pin-Strecken, horizontale Galerie wird nativer Scroller mit Snap, kein Lenis, kein Parallax"
---

# Ink Art Design – DESIGN.md

## 1. Recherche (Stand 12.12.2026)

ink-art-design.de war aus der Arbeitsumgebung nicht direkt abrufbar (Domain im Netzwerk gesperrt). Fakten stammen aus Suchergebnissen, die die Seite selbst zitieren, und aus Branchenverzeichnissen (Fresha, companyhouse, tattoola, cylex, golocal).

| Fakt | Wert | Status |
|---|---|---|
| Name | Ink Art Design – Tattoo Atelier | bestätigt (Website, Register) |
| Bonn | Rochusstraße 190, 53123 Bonn (Hardtberg/Duisdorf) | bestätigt |
| Bonn Telefon | 0228 94 73 97 67 · mobil 0176 75 89 04 40 | lt. Website-Snippet |
| Euskirchen | Neustraße 8, 53879 Euskirchen | lt. Website-Unterseite /tattoo-euskirchen/ |
| Euskirchen Kontakt | 02251 95 95 425 · eu@ink-art-design.de | lt. Website-Unterseite |
| Öffnungszeiten | Mo–Sa 11–19 Uhr, So geschlossen (beide Standorte) | lt. Website; ein Verzeichnis zeigt nur Mo–Do → **mit Kunde bestätigen** |
| Leistungen | Tattoos, Piercings, Permanent Make-up | lt. Verzeichnis-Zitat der Website |
| Ablauf | Beratung bis Stechen durch das Team; Walk-in-Beratung, wenn es ruhig ist; Termin telefonisch empfohlen | lt. Website |
| Inhaber | Register (companyhouse): „Jonas Nowacka" e.K., Eintrag Dez. 2022. Briefing: „Lukas Martsigkas". | **Widerspruch → auf der Seite nicht genannt, mit Kunde klären** |
| Artists | Keine Namen öffentlich auffindbar | **keine Namen erfunden**; Team-Abschnitt zeigt Freigabe-Hinweis |
| Bewertungen | tattoola „64+ / 5,0", TatScout „260 / 5,0", golocal 0,0 – widersprüchlich | **nicht verwendet** |
| Stile | ein Verzeichnis nennt Japanese und Realism (unbestätigt) | Filter nutzt neutrale Stilnamen, mit Kunde abgleichen |
| WhatsApp | vermutlich Mobilnummer 0176 75 89 04 40 | **mit Kunde bestätigen** |
| Markenfarben, Logo, Schrift | nicht auslesbar | abgeleitet, **mit Kunde bestätigen** |

## 2. Inventar – was nur dieses Studio hat

1. Zwei Räume: Bonn-Hardtberg und Euskirchen-Innenstadt, ~30 km auseinander.
2. Zwei Hausnummern, die sich als Typo eignen: **190** und **8**.
3. Name enthält drei Begriffe – Ink, Art, Design – die den Weg einer Arbeit beschreiben: Tinte, Kunst, Entwurf.
4. „Atelier" im Registernamen – nicht „Studio" oder „Shop".
5. Tattoo, Piercing und Permanent Make-up unter einem Dach.
6. Walk-in-Beratung, wenn ruhig – Termin aber telefonisch empfohlen.
7. Sechs Tage offen, Sonntag zu.
8. Eigenes Kürzel „eu@" für Euskirchen.
9. Zielgruppe zwischen Uni-Stadt Bonn und Kreisstadt Euskirchen.

**Ideensatz:** Auf dieser Seite wird das *Atelier* zur Galerie mit zwei Räumen – Rochusstraße 190 und Neustraße 8 –, und jede Arbeit wird durch die drei Wörter des Namens geführt: Ink → Art → Design.

Konkurrenztest: Zwei Hausnummern, „Atelier" und der dreiteilige Name gehören nur diesem Studio.

**Interaktives Element:** Anfrage-Konfigurator mit klickbarer Körperkarte (vorne/hinten, SVG) und Größenvergleich in Zentimetern direkt an der gewählten Stelle. Er nennt keine Preise und verspricht keine Termine.

## 3. Farbe

Schwarz (ink) trägt die Seite. Flächen wechseln über ink → ink-2 → ink-3 statt über Linien. **bone** ist das helle Gegenfeld: Der Abschnitt „Ink. Art. Design." und der Konfigurator-Abschluss stehen auf bone. **Zinnober** ist ein Nadelstich: aktiver Filter, Fokusring, Cursor-Punkt, die Hausnummern im Standortwechsel. Einmal pro Seite wird Zinnober zur ganzen Fläche (Wechsel zwischen den Standorten). Keine Verläufe, keine Schatten, kein Glas.

## 4. Schrift

Eine Familie: Archivo, variabel. Der Kontrast kommt aus der Breitenachse: Display bei wdth 62 / wght 850, riesig und eng; Fließtext bei wdth 100 / wght 400. Keine kursiven oder eingefärbten Einzelwörter in Überschriften. Keine Versalien-Mikrolabels, kein Monospace. Nichts unter 15 px.

## 5. Raster

12 Spalten auf Desktop, 4 auf Mobil, Ränder = gutter. Nachbarabschnitte haben nie dasselbe Layout: Vollbild → Typo-Band → asymmetrisches Raster → Liste → horizontale Strecke → Split → Formular → Fußzeile.

## 6. Seitenaufbau

1. **Hero (100svh):** Vollbild-Foto „blackwork-ruecken" mit langsamem Scale 1.12→1 beim Laden und Parallax beim Scrollen. Darüber „Ink Art Design" als Display in drei Zeilen, maskiert eingeblendet. Unten links ein Satz: „Tattoo Atelier in Bonn und Euskirchen. Tattoos, Piercings, Permanent Make-up." Unten rechts Hauptbutton „Anfrage stellen". Feste Kopfzeile: Wortmarke, Menü (Arbeiten, Team, Standorte, Anfrage), Sprung zur Anfrage.
2. **Typo-Übergang:** Ein gepinntes Band. Die Wörter „Ink.", „Art.", „Design." laufen nacheinander ein, jedes mit einem Satz darunter (Tinte = Handwerk, Kunst = Motiv, Design = Entwurf für deinen Körper). Auf bone.
3. **Portfolio mit Stilfiltern:** Filterleiste (Alle, Fineline, Blackwork, Black & Grey, Ornamental, Lettering) als Textknöpfe mit Zähler. Asymmetrisches Raster mit unterschiedlichen Bildgrößen; Filterwechsel mit FLIP-Animation (GSAP Flip oder eigene). Klick öffnet Fullscreen-Ansicht mit Clip-Path-Übergang, Pfeiltasten, Escape, Wischen auf Touch.
   Hinweis direkt am Raster: „Illustrative Fotografie – das Portfolio des Studios folgt nach Freigabe."
4. **Team:** Keine erfundenen Namen. Großer Satz: „Die Künstlerinnen und Künstler des Ateliers stellen sich hier mit eigenen Arbeiten vor." Daneben Liste der Rollen, die laut Website existieren (Beratung, Entwurf, Tattoo, Piercing, Permanent Make-up) und der Freigabe-Hinweis „Profile nach Freigabe durch das Studio".
5. **Horizontale Galerie:** Gepinnte Strecke auf Desktop, horizontales Scrollen per ScrollTrigger mit großformatigen Bildern (70–85vh), Bildunterschrift mit Stil + Körperstelle. Auf iPhone: nativer horizontaler Scroller mit Snap und Pfeilknöpfen. Innerhalb der Bilder leichtes Parallax (xPercent).
6. **Standorte:** Zwei riesige Hausnummern **190** und **8** als Umschalter. Gewählter Standort zeigt Adresse, Telefon, E-Mail, Öffnungszeiten, Link zu Google Maps (als normaler Link). Beim Wechsel wischt kurz die Zinnober-Fläche über den Bereich.
7. **Konfigurator:** Fünf Felder untereinander mit eigener Überschrift pro Frage (keine Nummern): Stil (Textknöpfe), Körperstelle (SVG-Körperkarte vorne/hinten + Liste als Alternative für Screenreader), Größe (Schieberegler 2–40 cm mit Live-Vorschau: Quadrat in cm-Maßstab an der gewählten Stelle, Text „etwa so groß wie eine Handfläche" etc.), Motividee (Textarea), Referenzbilder (lokal, Vorschau per URL.createObjectURL, max. 6, nichts wird hochgeladen), Standort, Name + Kontakt (Telefon oder E-Mail). Rechts (Desktop) / unten (Mobil) die Zusammenfassung, live. Absenden: Validierung mit Fehlermeldung und Fokus, dann Abschluss-Ansicht auf bone: „Demo – nichts wurde gesendet." mit Zusammenfassung. Honeypot-Feld + Zeitprüfung als Muster vorbereitet.
8. **Kontakt/Fußzeile:** Telefonnummern als Text + tel:-Link, WhatsApp-Link (wa.me/4917675890440, als „mit Studio bestätigen" im Kommentar), Öffnungszeiten, Hinweis „Private Demo von SVBC Media. Keine echten Anfragen.". Impressum/Datenschutz verweisen auf die bestehende Website.

## 7. Komponenten

- **Knopf primär:** bone-Fläche, ink-Schrift, eckig, 56 px hoch; Hover (nur hover:hover): Hintergrund wird accent. Fokus: 2 px Outline accent, Offset 4 px.
- **Textknopf (Filter, Stil):** keine Rahmen, keine Pillen. Inaktiv ash, aktiv bone mit Zinnober-Punkt davor (5 px Quadrat).
- **Bild:** immer randabfallend oder auf Raster, keine Rahmen, keine Rundung, `loading="lazy"` außer Hero, `decoding="async"`, feste `aspect-ratio`.
- **Cursor (nur hover:hover + pointer:fine):** kleiner Zinnober-Kreis 8 px folgt verzögert; über Bildern wächst er zu 72 px mit Wort „Ansehen" in ink. Systemcursor bleibt sichtbar.
- **Felder:** 16 px+ Schrift, 56 px hoch, Hintergrund ink-3, keine Rahmen, Unterkante 2 px bone bei Fokus accent.

## 8. Verbotsliste

Label-Zeilen über Überschriften · Pillen-Badges · 01/02/03, „Schritt 2" · Reihen gleicher Karten · Icons in Kacheln · Haarlinien als Deko · Verläufe (Ausnahme: keine) · Glow, Neon · Schatten auf ruhenden Elementen · Glassmorphism/backdrop-filter · Monospace · Versalien-Mikrolabels · Kursiv/Farbwort in Headlines · Kennzahl-Schablonen · Emoji · Totenköpfe, Rosen-Clipart, Tattoo-Maschinen-Icons · erfundene Artists, Bewertungen, Preise, Zitate.

## 9. Prüfung

Playwright bei 1440, 768, 390 px (iPhone 13 Emulation): seitliches Scrollen, Überschriften ≤ 2 Zeilen (außer Display-Wortmarke), Text ≥ 15 px, Kontrast ≥ 4,5:1, verbotene Stile per getComputedStyle, Schrift geladen, Konsole fehlerfrei, kompletter Konfigurator-Durchlauf inkl. leerem Absenden und Upload, Lightbox per Tastatur, Filter, Standortwechsel, reduced motion.

## 10. Mit Kunde bestätigen

- Inhaber (Register vs. Briefing)
- Öffnungszeiten (Mo–Sa vs. Mo–Do) und ob sie für beide Standorte gelten
- WhatsApp-Nummer
- Artist-Namen, Fotos, Instagram-Profile
- Logo und Hausfarbe (Zinnober ist ein Vorschlag)
- Freigabe echter Portfolio-Fotos, um die illustrative Fotografie (Unsplash-Lizenz) zu ersetzen
- Ob Piercing und Permanent Make-up an beiden Standorten angeboten werden
