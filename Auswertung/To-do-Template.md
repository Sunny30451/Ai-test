# To-do-Liste – {{ARCHIV_NAME}}

> **To-do-Template 1.0** – einheitlich fuer alle ZIP-Archive der Prompt-Abfolge
> **Ziel:** Die App ohne Aenderung der entpackten Originaldateien als self-hosted Node.js-Anwendung via npm bereitstellen und ueber `index.html` starten.
> **Leitplanke:** Originaldateien nur lesen; jede Implementierung erfolgt ausschliesslich unter `app/`.

| Nr. | Schritt | Umsetzung / Befehl | Status |
|---:|---|---|---|
| 1 | Originale schuetzen und pruefen | ZIP-Inhalt mit `{{ORIGINAL_PFAD}}` vergleichen (Entpacken in Temp-Verzeichnis, `diff -r`); keine Originaldatei aendern oder loeschen. | Offen |
| 2 | App-Verzeichnis anlegen | `mkdir -p app`; Laufzeitdaten (`app/data/`) per `.gitignore` ausschliessen. | Offen |
| 3 | npm-Projekt definieren | `app/package.json` mit `"start": "node server.js"`, optional `"seed"` und `"test"`; Abhaengigkeiten nur wenn erforderlich. | Offen |
| 4 | GitHub-Datenmodell umsetzen | `app/schema.sql` mit Accounts, Repositories, Branches, Commits, Fremdschluesseln, UNIQUE/CHECK und Indizes. | Offen |
| 5 | Server und CRUD-API implementieren | `app/server.js`: REST-Endpunkte `/api/accounts`, `/api/repositories`, `/api/branches`, `/api/commits`, Validierung, Fehlerbehandlung, statische Dateien. | Offen |
| 6 | Startoberflaeche erstellen | `app/index.html`, `app/app.js`, `app/style.css`: CRUD-Oberflaeche fuer alle vier Ressourcen; `/` und `/index.html` liefern die Oberflaeche. | Offen |
| 7 | Optional Demo-Daten laden | `cd app && npm run seed` (nur fuer Entwicklung/Test; keine produktiven Zugangsdaten). | Offen |
| 8 | Qualitaet pruefen | `cd app && npm test`; zusaetzlich Start ueber `npm start` und HTTP-Aufruf von `/`, `/app.js`, `/style.css`, `/api`. | Offen |
| 9 | Anwendung starten | `cd app && npm start`, danach **http://localhost:3000/index.html** im Browser oeffnen. | Offen |
| 10 | Fehler dokumentieren | Festgestellte Fehler mit notwendigem Fix in `Analyse/fixes.md` festhalten; Originale nicht patchen. | Offen |

## Start in Kurzform

```bash
cd {{ARCHIV_NAME}}/app
npm start
# Browser: http://localhost:3000/index.html
```

Optional:

```bash
npm run seed   # Demo-Daten
npm test       # Smoke-Test der CRUD-API
```

**Ergebnis des Vergleichs:** {{ORIGINAL_CHECK_DETAIL}}
