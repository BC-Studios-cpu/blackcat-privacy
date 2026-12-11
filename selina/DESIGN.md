---
name: Selina Permanent Make-up — Demo (SVBC Media)
colors:
  light:
    bg: "#F4EFEB"        # gebrochenes Weiß (Grund)
    tone: "#E9D6D0"      # Rosé (Tonstufe, Flächen)
    ink: "#17090D"       # Schwarz mit Bordeaux-Stich (Text)
    muted: "#5A4146"     # Nebenfarbe (Fließtext 2), 7.4:1 auf bg
    accent: "#7A1F33"    # Bordeaux (Links, Fokus, Buttons), 8.6:1 auf bg
    field: "#4A0F1E"     # Bordeaux tief (das eine Farbfeld), Text darauf #F4EFEB
  dark:
    bg: "#140A0C"
    tone: "#24141A"
    ink: "#F2E8E5"
    muted: "#C9B3B6"
    accent: "#E8A9B4"    # Rosé hell als Akzent im Dunkeln
    field: "#4A0F1E"
typography:
  display: "Bodoni Moda (Google Fonts), 400/500, optisch groß; Fallback Didot, 'Times New Roman', serif"
  text: "Jost (Google Fonts), 400/500; Fallback system-ui, sans-serif"
  sizes: { hero: "clamp(44px, 8.4vw, 128px)", h2: "clamp(34px, 5vw, 72px)", h3: "clamp(24px, 2.4vw, 32px)", body: "17px", small: "15px" }
  rules: "nichts unter 15 px; Zeilenhöhe Display 1.02, Text 1.6; text-wrap: balance; Umlaute ä ö ü ß prüfen"
spacing: { edge: "clamp(16px, 3vw, 32px)", section: "clamp(96px, 14vw, 200px)", inner: "24px / 40px" }
rounded: "0 überall (eckig). Einzige Ausnahme: keine."
motion:
  interaction: "150–250 ms, cubic-bezier(.2,.7,.2,1), nur transform/opacity"
  reveal: "Einmalige Enthüllungen (Hero, Masken) 700–900 ms – bewusste Ausnahme für den cinematischen Hero, nur transform/opacity"
  reduced: "prefers-reduced-motion: alle Animationen aus, Inhalte sofort sichtbar"
---

# Idee

**Auf dieser Seite wird der feine Pigmentstrich, aus dem Selinas Arbeit besteht, zum Gestaltungsmittel.**
Das Wortlogo "Selina" trägt statt des i-Punkts einen schräg gesetzten Bordeaux-Strich, wie ein einzelnes Härchen einer Powder Brow. Diese Neigung (−14°) kehrt überall wieder: Bildwechsel wischen in dieser Richtung, der Ablauf wird als ein einziger wachsender Strich erzählt, Hover-Unterstreichungen sind dieser Strich.
Konkurrenztest: Ein Wellness-Salon um die Ecke (z. B. am Burgweiher 10) hätte keinen Grund für diesen Strich. Er gehört zu Pigmentierung und zu "Selina".

Inventar (nur dieser Kunde):
1. Name Selina, Inhaberin, Make-up-Künstlerin (Treatwell-Profil).
2. Spezialisierung Permanent Make-up und Augenbrauenstyling.
3. Powder Brows, Aquarell Lips, Henna Brows (Treatwell-Profil, so genannt).
4. Spricht Deutsch und Englisch.
5. Am Burgweiher 4, 53123 Bonn-Duisdorf.
6. Bushaltestelle Bonn Rathaus Hardtberg ca. 1 Minute zu Fuß (Treatwell).
7. Betrieb erscheint als "by Body & Beauty".
8. Nimmt derzeit keine Online-Buchungen über Treatwell an → persönliche Anfrage ist der Weg.
9. Telefon laut Das Örtliche (Eintrag "Body & Beauty Kosmetikstudio", gleiche Adresse): 01590 6 10 94 38.
10. Hygiene und Zufriedenheit als eigener Anspruch (Profiltext).

Interaktives Element aus der Idee: Behandlung wählen → Bild wischt im Strichwinkel → "Diese Behandlung anfragen" setzt die Wahl im Beratungsformular vor.

# Farbe
Bordeaux trägt, Rosé trennt Flächen, Schwarz ist Text. Genau ein volles Bordeaux-Farbfeld (Beratung). Keine Verläufe, keine Schatten, kein Lila/Indigo. Foto mit blauem Licht nur in Graustufen.

# Schrift
Bodoni Moda für Wortlogo, Headlines und große Zitate (Fashion-Editorial). Jost für alles andere. Keine Versalien-Labels, keine Kursiv-Hervorhebung einzelner Wörter.

# Raster
12 Spalten, max. 1440 px, asymmetrisch: Bilder brechen aus (über Rand), Text sitzt versetzt. Nachbarabschnitte immer mit anderem Layout. Unter 600 px: eine Spalte, Bild vor Text.

# Komponenten
- Navigation: Wortlogo links, rechts nur "Behandlungen", "Ablauf", "Über Selina", "Kontakt" + Button "Beratung anfragen". Mobil: "Menü"-Textknopf, Vollbild-Overlay in Bordeaux.
- Buttons: eckig, Bordeaux-Fläche, Text #F4EFEB, min. 48 px hoch. Ein Hauptbutton pro Bildschirm.
- Formular: echte Labels, 17 px Felder, untere Linie 1 px als Funktion (nicht Deko), Fehlermeldung unter Feld + Fokus.
- Galerie: nativer horizontaler Scroller (scroll-snap) mit Zurück/Weiter-Knöpfen und Pfeiltasten.

# Verbotsliste
Label-Zeilen über Überschriften, Pillen-Badges, 01/02/03 oder "Schritt 2", Reihen gleicher Karten, Icon-Kacheln, Karten in Karten, Deko-Haarlinien, Verläufe, Leuchten, Schatten, Glas, Monospace, Versalien-Mikrolabels, Lila, Emoji, alles zentriert, erfundene Bewertungen/Zertifikate/Zahlen, das Wort "KI".

# Prüfung
Playwright bei 1440/768/390, hell und dunkel: kein seitliches Scrollen, Überschriften ≤ 2 Zeilen (Hero-Wortlogo ausgenommen), kein Text < 15 px, Kontrast ≥ 4.5:1, keine Schatten/Verläufe/Radien/Monospace/Versalien, Fonts geladen, keine JS-Fehler, Formular leer/extrem/gültig.

# Mit Kunde bestätigen
- Öffnungszeiten (nirgends veröffentlicht gefunden) → Platzhalter.
- Telefonnummer (nur aus Das Örtliche, Eintrag "Body & Beauty Kosmetikstudio").
- E-Mail-Adresse, Instagram → Platzhalter.
- Preise, Behandlungsdauer, Zeitpunkt der Nachbehandlung → nicht genannt.
- Echte Fotos von Selina und ihren Arbeiten (alle Bilder sind Unsplash-Stellvertreter; bei "Über Selina" ein Stillleben statt eines fremden Gesichts).
- Echte Logo-/Markenfarben (keine gefunden; Wortlogo ist ein Vorschlag).
- Ob Henna Brows im Studio wie beschrieben durchgeführt werden.

Quellen: treatwell.de/ort/selina-permanent-make-up-by-body-beauty (Suchergebnis-Auszug, 11.12.2026), dasoertliche.de (Eintrag Body & Beauty Kosmetikstudio).
