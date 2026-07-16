# AI Kanban Orchestrator – HTML-Template

Das Template bildet die bereitgestellte Dashboard-Vorlage als eigenständige, responsive Weboberfläche nach.

## Start

`index.html` direkt im Browser öffnen. Es werden keine externen Pakete, Fonts oder CDNs benötigt.

## Dateien

- `index.html` – semantische Grundstruktur
- `styles.css` – Desktop-Raster, responsive Darstellung und Komponenten-Styling
- `app.js` – Daten, Rendering und Interaktionen
- `components/` – einzelne HTML-Fragmente für Fenster und größere Dashboard-Bereiche
- `components/manifest.json` – stabile Zuordnung der Komponentennamen zu Dateien
- `build.mjs` – setzt die Fragmente ohne externe Abhängigkeiten in `index.html` ein

## Komponenten bearbeiten

Die KPI- und Analysefenster unter `components/windows/` sind die maßgeblichen HTML-Dateien. Nach einer Änderung wird die direkt öffnungsfähige Gesamtseite neu gebaut:

```powershell
npm run build
```

Der Builder löst auch verschachtelte `@include`-Anweisungen auf. Die erzeugte `index.html` funktioniert danach weiterhin direkt über `file://`; ein Webserver ist nicht erforderlich.

Für eine spätere Backend-Anbindung können dieselben Fragmente serverseitig eingebunden werden. Jedes Fenster besitzt zusätzlich ein stabiles `data-window`-Attribut, beispielsweise `data-window="audit-log"` oder `data-window="tokens-costs"`.

### Struktur

```text
components/
├── flow-window.html
├── kanban-window.html
├── agents-window.html
├── stats-strip.html
├── bottom-strip.html
├── project-modal.html
├── restore-tray.html
├── layout-drawer.html
└── windows/
    ├── stats/       # 6 einzelne KPI-Fenster
    └── bottom/      # 6 einzelne Analysefenster
```

## Enthaltene Interaktionen

- Light-/Dark-Mode mit gespeicherter Auswahl
- Layout-Editor zum Ein- und Ausblenden aller Hauptbereiche
- minimierbare und ausblendbare Kanban-Spalten, KPI- und Analyse-Fenster
- frei verschiebbare Kanban-Spalten, KPI- und Analyse-Fenster per Drag-and-drop
- lokale Speicherung der individuellen Anordnung
- sichtbare „Ausgeblendet“-Leiste zum Wiederherstellen geschlossener Fenster
- drei kollisionsfreie Fensterbreiten: normal, breit und volle Zeile
- frei einstellbare Fensterhöhe über den Griff unten rechts
- Projekt- und Importdialog
- Markdown-Dateiauswahl
- Agentenauswahl
- verschiebbare Kanban-Karten per Drag-and-drop
- Feedback für Filter, neue Karten und Agentenverwaltung

## Geschlossene Fenster wieder öffnen

Sobald ein Bereich oder Fenster geschlossen wurde, erscheint unten rechts die Schaltfläche **Ausgeblendet**. Dort kann jedes Element einzeln oder über **Alle wiederherstellen** zurückgeholt werden. Alternativ sind alle Fenster weiterhin im Menü **Layout** in der Kopfzeile verfügbar.

Die Fensterbreite wird über `1×` / `2×` / `↔` umgeschaltet. Die Höhe lässt sich am Griff unten rechts ziehen.
