# CheatSheets

Kurzreferenzen zu R- und Python-Paketen im Stil der tidyverse-Cheatsheets. Ein Klick auf eine Funktion öffnet ein Fenster mit lauffähigem Beispiel, echter Ausgabe und Links zu Referenz und Buch.

Online: https://jan-n-l.github.io/CheatSheets/ (sobald GitHub Pages eingeschaltet ist, siehe unten)

## Aufbau

```
index.html            Startseite (wird erzeugt: tools/build_index.py)
shared/
  cheatsheet.css      gemeinsame Gestaltung aller Cheatsheets
  cheatsheet.js       Piktogramme, Suche, Filter, Kopier-Knöpfe, Funktionsfenster
  bausteine.html      alle Bausteine mit HTML zum Kopieren
vorlage/              Vorlage für neue Cheatsheets (nicht direkt bearbeiten)
tools/                Werkzeuge (siehe unten)
lidR/, cluster/        je ein Cheatsheet
  index.html          die Seite (Beispieldaten stecken als JSON-Block darin)
  ex/                 Grafiken der Beispiele
  build/
    config.json       Einstellungen
    examples.txt      Beispiele (Quelle)
    examples.json     Beispiele mit Ausgabe (erzeugt)
    book.json         Fundstellen im Buch (erzeugt)
    figdata.json      Daten für die Grafiken der Seite (optional, z.B. aus figdata.R)
```

Jede Seite läuft per Doppelklick ohne Server und auf GitHub Pages.

## Neues Cheatsheet

Alle Befehle im Repo-Ordner ausführen.

1. Anlegen:
   ```
   python tools/new_sheet.py terra --package terra --language r --title "terra Cheatsheet" --lead "Rasterdaten in R." --ref "https://rspatial.github.io/terra/reference/" --book "https://rspatial.org/" --bookname "rspatial.org" --color "#1d5fd0"
   ```
   `--ref` ist der Anfang aller Referenz-Links. Ein Link `<ref>name` öffnet das Beispielfenster, wenn es ein Beispiel mit dem Schlüssel gibt, der dem Linktext entspricht.
2. `terra/index.html` füllen: Kapitel als `<section class="sec">`, Funktionen als Zeilen (`.r`), Grafiken als SVG. Bausteine: `shared/bausteine.html`.
3. Beispiele in `terra/build/examples.txt` schreiben (Format unten).
4. Beispiele ausführen:
   - R: `Rscript tools/run_examples.R terra` (3D-Bilder unter Linux: `xvfb-run -a Rscript ...`)
   - Python: `python tools/run_examples.py terra`
5. Buchstellen suchen (wenn `book.pages` in der Konfiguration gesetzt ist): `python tools/bookmap.py terra`
6. Alles in die Seite schreiben: `python tools/build_data.py terra`
7. Nur R: Links prüfen: `Rscript tools/check_refs.R terra`
8. Startseite neu erzeugen: `python tools/build_index.py`
9. Optional, eigenständige Datei (z.B. für ein Claude-Artefakt): `python tools/bundle.py terra` schreibt nach `dist/terra/`.

### Lesehilfe zu jeder Grafik

Jede Grafik, jede Kennzahl und jede Tabelle mit Werten bekommt direkt darunter eine Lesehilfe (Baustein «Lesehilfe» in `shared/bausteine.html`): was das Bild zeigt, was 0 und der grösste Wert heissen, was besser ist (oder dass es kein besser gibt), ein Satz zu den Zahlen im Bild, Quelle. Zonen einer Skala nur aus einer Quelle übernehmen.

### Grafiken aus echten Rechnungen

Optional schreibt ein Skript im Ordner `build/` (z.B. `cluster/build/figdata.R`) die Daten für die Grafiken der Seite nach `build/figdata.json`. `tools/build_data.py` setzt sie in den Block `<script type="application/json" id="figdata">` ein. Ablauf dann: `Rscript <ordner>/build/figdata.R`, danach Schritt 6.

### Format von examples.txt

```
### schluessel1, schluessel2 | flags
code
```

- Jeder Schlüssel ist ein Linktext auf der Seite (ohne Klammern), z.B. `readLAS`. Heissen mehrere Funktionen gleich (z.B. `plot`), bekommt der Link `data-k="plot.agnes"` und das Beispiel den Schlüssel `plot.agnes`.
- Flags: `3d` (Standbild des rgl-Fensters, nur R), `noimg` (keine Grafik speichern), `noeval: Text` (nicht ausführen, Text erscheint statt einer Ausgabe).
- Jedes Beispiel muss für sich laufen, nur mit `setup` aus der Konfiguration davor.
- Die letzte Grafik eines Beispiels wird gespeichert.

### config.json

| Feld | Bedeutung |
|---|---|
| `title`, `description`, `color` | für Startseite und Seite |
| `language` | `r` oder `python` |
| `package` | Paket; bei Python ggf. `dist` für den Namen der Distribution |
| `setup` | Voraussetzung, wird im Fenster angezeigt und vor jedem Beispiel ausgeführt (Python) bzw. geladen (R) |
| `foot` | Satz unter jeder Ausgabe |
| `ref`, `refText` | Präfix der Referenz-Links; Text des Hilfe-Links (`{a}` = Anker) |
| `runner.hidden_setup` | Code, der unsichtbar vor allen Beispielen läuft |
| `runner.drop_lines` | Zeilen der Ausgabe, die entfernt werden (reguläre Ausdrücke) |
| `book.name`, `book.base`, `book.pages` | Buch bzw. Anleitung: Name, Basis-URL, Seiten in Lesereihenfolge |
| `book.numbered` | `true`, wenn Seitentitel mit Kapitelnummer beginnen (Quarto-Bücher) |
| `book.home` | Funktion → Seite, die zuerst durchsucht wird |
| `book.override` | feste Fundstelle `[seite#anker, kapitel, kapiteltitel, abschnitt]` oder `null` |
| `book.notes` | Hinweis je Funktion, z.B. alter Name im Buch |
| `book.missing` | Text im Fenster, wenn eine Funktion keine Fundstelle hat (Standard: «Dort nicht behandelt.») |
| `aliases` | weiterer Linktext → bestehender Schlüssel |
| `nonfun` | Schlüssel, die keine Funktionen sind (Datensätze, Objektbeschreibungen): Titel im Fenster ohne Klammern |
| `d3` | Beispiele, deren Bild ein 3D-Standbild ist |

## Werkzeuge installieren

- R: Pakete des Cheatsheets sowie `evaluate`, `jsonlite`, `ragg`; für 3D `rgl`.
- Python: `beautifulsoup4` (für bookmap.py), `matplotlib` und die Pakete des Cheatsheets.

## GitHub Pages einschalten

Einmalig auf GitHub: Settings → Pages → Source «Deploy from a branch», Branch `main`, Ordner `/ (root)`. Die Datei `.nojekyll` sorgt dafür, dass alle Ordner unverändert veröffentlicht werden.

## Lizenz

Jedes Cheatsheet nennt am Ende seine Quellen und deren Lizenz. Das lidR-Cheatsheet fasst das lidRbook zusammen und steht wie dieses unter CC BY-NC-SA 2.0.
