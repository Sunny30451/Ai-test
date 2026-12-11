# PromptLab – Landingpage fuer KI-Testprojekte

Statische, abhängigkeitsfreie Web-App zur Erfassung und Anzeige von KI-Testprojekten und ihren Testergebnissen.

## Start

Die Datei `index.html` kann direkt im Browser geoeffnet werden. Alternativ kann ein beliebiger statischer Webserver verwendet werden:

```bash
cd Landing
python3 -m http.server 8080
# http://localhost:8080/
```

Es sind weder ein Build-Schritt noch npm-Pakete oder eine Server-Datenbank erforderlich.

## Funktionen

- **Top-Bar:** Logo, Slogan, DE/EN-Umschaltung, Hell/Dunkel/System und Einstellungen
- **Breadcrumb-Navigation:** Home, Projekte, Testing, Auswertung, Einstellungen
- **Home:** aktives Projekt mit Titel/Status, Eingabemaske „Neues Ergebnis“ und Übersicht aller Test-Projekte
- **Projekte:** anlegen, bearbeiten, löschen, suchen, filtern und aktives Projekt auswählen
- **Testing:** Ergebnislisten mit Projekt-/Statusfilter und Löschfunktion
- **Auswertung:** Projekt-/Testanzahl, Bestehensquote, Durchschnittsscore, Statusverteilung und Modellstatistik
- **Einstellungen:** Sprache, Farbschema, aktives Projekt, JSON-Export/-Import, Demo-Reset und Datenlöschung
- **Footer:** Slogan, dynamische Projekt-/Testanzahl sowie Links zu Skillportal und Skill-Hub

## Datenhaltung

Alle Daten werden ausschliesslich lokal im Browser gespeichert:

| Schlüssel | Inhalt |
|---|---|
| `promptlab.data.v1` | Projekte, Ergebnisse und aktives Projekt |
| `promptlab.settings.v1` | Sprache und Farbschema |
| `promptlab.theme` | Frühes Theme-Laden ohne Aufblitzen |

Beim ersten Start werden Demo-Daten angelegt. Sie können in den Einstellungen zurückgesetzt oder vollständig gelöscht werden. Ein JSON-Export dient der Sicherung bzw. Übertragung in einen anderen Browser.

## Datenmodell

- **Projekt:** `id`, `title`, `status` (active/planned/paused/done), `description`, `createdAt`, `updatedAt`
- **Ergebnis:** `id`, `projectId`, `title`, `model`, `status` (pending/review/passed/failed), `score` (0–100 oder leer), `reference`, `prompt`, `notes`, `createdAt`

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Semantische Seitenstruktur und alle Ansichten |
| `styles.css` | Responsives Layout, Hell/Dunkel/System-Themes |
| `app.js` | Routing, i18n, CRUD, Persistenz und Statistiken |
| `README.md` | Diese Dokumentation |

## Hinweise

- Die Anwendung arbeitet bewusst ohne Backend; Daten sind browser- und gerätebezogen.
- Für einen produktiven Mehrbenutzerbetrieb wären Authentifizierung, serverseitige Persistenz und eine API zu ergänzen.
- Externe Links öffnen in einem neuen Tab mit `noopener noreferrer`.
