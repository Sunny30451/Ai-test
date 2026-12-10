# Fixes – ds41flash

> **Fehler- und Fix-Template 1.0** – einheitlich fuer alle ZIP-Archive der Prompt-Abfolge
> **Grundsatz:** Bestehende Dateien werden nie geaendert. Fixes werden entweder nur dokumentiert oder als neue Implementierung unter `app/` umgesetzt.

## Festgestellte Fehler und notwendige Fixes

| Nr. | Fundstelle / Nachweis | Fehler bzw. Hindernis | Auswirkung | Notwendiger Fix | Status |
|---:|---|---|---|---|---|
| F-01 | `crud/schema.sql`, `crud/resources.py`, `crud/seed.sql` | Das Datenmodell bildet Kunde/Produkt/Bestellung/Bestellposition ab, nicht GitHub-Account/Repository/Branch/Commit. | Fachlich falsche Verwaltungs-App; keine Verwaltung von GitHub-Accounts moeglich. | Eigenes GitHub-Schema mit Accounts, Repositories, Branches und Commits erstellen; Originalschema nicht umschreiben. | In `app/schema.sql` neu umgesetzt; Original unveraendert. |
| F-02 | Gesamtes Archiv; Suche nach Server/HTTP/UI/Einstiegspunkt ohne Treffer | Keine ausfuehrbare Anwendung: keine HTTP-API, keine CLI, keine `index.html`, kein Startbefehl. | Das CRUD-Interface ist nur als Python-Bibliothek aufrufbar; kein Start ueber Browser moeglich. | HTTP-Server mit REST-Endpunkten und statischer Oberflaeche implementieren. | `app/server.js`, `app/index.html`, `app/app.js`, `app/style.css`; Original unveraendert. |
| F-03 | `crud/repository.py`, `_filter_sql()` (Zeilen 166–181); reproduziert mit `aktiv='true'` | Boolesche Filterwerte werden als Text gebunden. Die Abfrage `aktiv='true'` liefert 0 Treffer, obwohl zwei aktive Kunden vorhanden sind (`aktiv=1` liefert 2). | Filter ueber boolesche Felder sind fuer API-/UI-typische Werte wie `true`/`false` fehlerhaft. | Fuer Felder vom Typ `KIND_BOOL` den Wert vor dem Binden mit `_to_bool()` aus `validation.py` nach 0/1 konvertieren; andernfalls Validierungsfehler ausloesen. | Am Original **nicht** angewendet (Vorgabe). Die Node-Implementierung ist davon nicht betroffen. |
| F-04 | Archiv enthält nur `.py`- und `.sql`-Dateien; keine `package.json` | Die geforderte Laufzeit „self-hosted Node.js mittels npm“ ist nicht vorhanden. | `npm start` und ein Start ueber `index.html` sind mit den Originaldateien nicht moeglich. | Eigenstaendiges npm-Projekt mit Startskript, Node-Server und `index.html` bereitstellen. | `app/package.json` mit `npm start`, `npm run seed`, `npm test`; Original unveraendert. |
| F-05 | Gesamtes Archiv; kein Test-/Abhaengigkeitsmanifest | Keine Tests und keine dokumentierte Start-/Installationskonfiguration fuer die Python-Bibliothek. | Reproduzierbarer Betrieb und automatisierte Pruefung fehlen. | Start-/Testdokumentation und automatisierte Smoke-Tests bereitstellen. | `app/test/smoke.test.js`, `Analyse/To-do-Liste.md`; 6 Tests bestanden. |

## Ergebnis der Pruefung der neuen App

Bei Implementierung und Pruefung der neuen Anwendung unter `app/` sind **keine offenen Laufzeitfehler** aufgetreten:

- `npm test`: 6 Tests bestanden, 0 fehlgeschlagen.
- `npm start`: Server lauscht auf Port 3000.
- `GET /`, `GET /index.html`, `GET /app.js`, `GET /style.css`: HTTP 200.
- CRUD-, Validierungs-, Eindeutigkeits-, Fremdschluessel- und Kaskadentests der API: bestanden.

## Betriebshinweise (keine Codefehler)

- Die App ist fuer den lokalen/self-hosted Einzelplatzbetrieb ohne Authentifizierung ausgelegt. Vor einem Mehrbenutzer- oder Internetbetrieb waeren Authentifizierung, Autorisierung, CSRF-/Rate-Limit-Schutz und TLS zu ergaenzen.
- `app/data/github.db` ist eine Laufzeitdatei und wird nicht versioniert. Demo-Daten lassen sich mit `npm run seed` erzeugen.
