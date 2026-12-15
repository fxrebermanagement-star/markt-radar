# Werkzeuge für die Website

Die Seiten (index.html, maps.html, ...) werden aus Bausteinen erzeugt. Nichts davon ist geheim.

## Seiten neu bauen
```
python3 tools/build_pages.py
```
- `tools/src/top.html` ist das Menü, `tools/src/tail.html` die Fusszeile mit Cookie-Hinweis und Nach-oben-Knopf, `tools/src/head.html` der Kopf.
- `tools/src/pages/<seite>.html` enthält nur den Inhalt der jeweiligen Seite.
- Titel, Beschreibung und Vorschaubild jeder Seite stehen oben in `tools/build_pages.py`.
- Das Skript setzt auch die Cache-Hashes für `styles.css` und `app.js`. Danach die erzeugten HTML-Dateien committen.
- `404.html` verwendet absolute Pfade (`/markt-radar/...`), damit sie aus jeder Tiefe funktioniert.

## Vorschaubilder neu erzeugen
```
python3 tools/make_og.py
```
Schreibt `assets/og/og-<seite>.jpg` (1200x630). Braucht Playwright (Chromium) und Pillow.

## Daten
Die JSON-Dateien in `data/` werden von den GitHub Actions (`update-cot`, `update-data`) mit `scripts/fetch_cot.py` und `scripts/fetch_data.py` aktualisiert. Die Seiten selbst werden dabei nicht verändert.
