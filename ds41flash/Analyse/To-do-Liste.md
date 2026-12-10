# To-do-Liste – ds41flash

> **To-do-Template 1.0** – einheitlich fuer alle ZIP-Archive der Prompt-Abfolge
> **Ziel:** Die App ohne Aenderung der entpackten Originaldateien als self-hosted Node.js-Anwendung via npm bereitstellen und ueber `index.html` starten.
> **Leitplanke:** Originaldateien nur lesen; jede Implementierung erfolgt ausschliesslich unter `app/`.

| Nr. | Schritt | Umsetzung / Befehl | Status |
|---:|---|---|---|
| 1 | Originale schuetzen und pruefen | ZIP-Inhalt mit `ds41flash/crud/` vergleichen (`diff -r`); keine Datei dort aendern oder loeschen. | Erledigt |
| 2 | App-Verzeichnis anlegen | `mkdir -p app`; Laufzeitdaten (`app/data/`) per `.gitignore` ausschliessen. | Erledigt |
| 3 | npm-Projekt definieren | `app/package.json` mit `"start": "node server.js"`, `"seed": "node seed.js"`, `"test": "node --test test/smoke.test.js"`; keine externen Abhaengigkeiten. | Erledigt |
| 4 | GitHub-Datenmodell umsetzen | `app/schema.sql` mit Accounts, Repositories, Branches, Commits, Fremdschluesseln, UNIQUE/CHECK und Indizes. | Erledigt |
| 5 | Server und CRUD-API implementieren | `app/server.js`: REST-Endpunkte `/api/accounts`, `/api/repositories`, `/api/branches`, `/api/commits`, Validierung, Fehlerbehandlung, statische Dateien. | Erledigt |
| 6 | Startoberflaeche erstellen | `app/index.html`, `app/app.js`, `app/style.css`: CRUD-Oberflaeche fuer alle vier Ressourcen; `/` und `/index.html` liefern die Oberflaeche. | Erledigt |
| 7 | Optional Demo-Daten laden | `cd app && npm run seed` (nur fuer Entwicklung/Test). | Erledigt |
| 8 | Qualitaet pruefen | `cd app && npm test`; zusaetzlich Start ueber `npm start` und HTTP-Aufruf von `/`, `/app.js`, `/style.css`, `/api`. | Erledigt |
| 9 | Anwendung starten | `cd app && npm start`, danach **http://localhost:3000/index.html** im Browser oeffnen. | Erledigt |
| 10 | Fehler dokumentieren | Festgestellte Fehler mit notwendigem Fix in [`fixes.md`](fixes.md) festhalten; Originale nicht patchen. | Erledigt |

## Start in Kurzform

```bash
cd ds41flash/app
npm start
# Browser: http://localhost:3000/index.html
```

Optional:

```bash
npm run seed   # Demo-Daten
npm test       # Smoke-Test der CRUD-API
```

**Ergebnis des Vergleichs:** Die Originaldateien unter `crud/` sind identisch mit dem ZIP-Inhalt. Die Anwendung benoetigt keine Aenderung daran; die fachlich fehlenden GitHub-Strukturen werden vollstaendig in `app/` bereitgestellt.
