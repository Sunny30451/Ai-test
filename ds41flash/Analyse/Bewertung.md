# Bewertung – ds41flash

> **Berichts-Template 1.0** – einheitlich fuer alle ZIP-Archive der Prompt-Abfolge
> **Archiv:** `ds41flash.zip` (SHA-256: `ce781aca2b546d89e466d1d20ff84e64eb2896bc64117fcc1b702661a5ff2bb8`)
> **Pruefdatum:** 2026-12-10
> **Pruefgegenstand:** entpackte Originaldateien unter `ds41flash/crud/` (unveraendert)
> **Zielsetzung:** Datenbank-Modell und CRUD-Interface zur Verwaltung von GitHub-Accounts

## 1. Kurzfazit

Die Dateien bilden eine technisch sauber geschichtete, generische CRUD-Bibliothek fuer ein **Kunden-/Produkt-/Bestellwesen**. Sie sind fuer die geforderte Verwaltung von **GitHub-Accounts, Repositories, Branches und Commits fachlich nicht direkt geeignet**. Es fehlen ausserdem eine ausfuehrbare HTTP-API, eine Oberflaeche und die geforderte Node.js-/npm-Laufzeit. Die Originaldateien wurden nicht veraendert; die lauffaehige Anwendung wurde vollstaendig neu unter `app/` implementiert.

**Gesamtbewertung: 48/100 Punkten – nur eingeschraenkt als technische Vorlage geeignet, nicht direkt als Ziel-App einsetzbar.**

## 2. Kriterien und Bewertung

Bewertung je Kriterium von 0 (nicht erfuellt) bis 5 (voll erfuellt); gewichtete Punkte = Gewicht × Note / 5.

| Kriterium | Gewicht | Note (0–5) | Punkte | Begruendung |
|---|---:|---:|---:|---|
| K1 Fachliches Datenmodell fuer GitHub-Accounts | 25 % | 0 | 0,00 | Keine Entitaeten Account, Repository, Branch oder Commit; stattdessen Kunde, Produkt, Bestellung, Bestellposition. |
| K2 Datenbankentwurf und Integritaet | 20 % | 4 | 16,00 | Sauberes SQLite-Schema mit Primaer-/Fremdschluesseln, UNIQUE, CHECK, NOT NULL, Indizes und Aggregationssicht. Fachlich jedoch falsche Domaene. |
| K3 CRUD-Funktionalitaet und Schnittstellen | 20 % | 3 | 12,00 | Create, Read, Update, Delete, Listen, Filtern, Sortieren, Paginieren und Zaehlen sind in `repository.py` vorhanden. Es gibt aber keinen HTTP-Endpunkt und keine Benutzeroberflaeche. |
| K4 Validierung und Datensicherheit | 15 % | 4 | 12,00 | Parametrisierte SQL-Abfragen, Bezeichner-Whitelist, zweistufige Validierung und Integritaetsfehler-Uebersetzung. Abschlag fuer den Bool-Filterfehler (siehe `fixes.md`, F-03). |
| K5 Architektur und Wartbarkeit | 10 % | 4 | 8,00 | Klare Schichten (database/repository/resources/service/validation), Registry-Ansatz und Transaktionen mit Savepoints. Keine Tests/Paketierung im Archiv. |
| K6 Betrieb als self-hosted Node/npm-App mit index.html | 10 % | 0 | 0,00 | Reine Python-Bibliothek ohne Einstiegspunkt, ohne package.json, ohne index.html und ohne Node-Laufzeit. |
| **Gesamt** | **100 %** |  | **48,00** |  | 

**Einordnung:** 80–100 = direkt geeignet; 60–79 = bedingt geeignet; 40–59 = nur eingeschraenkt geeignet; 0–39 = nicht geeignet.

## 3. Detailbefunde

### 3.1 Datenbank-Modell

- `schema.sql` definiert `kunde`, `produkt`, `bestellung` und `bestellposition`; die Sicht `v_bestellung_summe` aggregiert Bestellungen.
- Die im Ausgangsprompt geforderten GitHub-Entitaeten **Nutzer/Account, Repository, Branch und Commit** fehlen vollstaendig.
- Positiv: Geldwerte als Ganzzahl in Cent, zusammengesetzter Primaerschluessel fuer Positionen, `ON DELETE CASCADE`/`RESTRICT`, passende Indizes und ein bewusst fan-out-freier Join in der Sicht.

### 3.2 CRUD-Interface

- `repository.py` stellt generisches CRUD je Registry-Ressource bereit, inklusive Filteroperatoren (`eq`, `ne`, `lt`, `like` …), Sortierung mit Whitelist und Limit/Offset.
- `service.py` zeigt atomare Mehrschritt-Vorgaenge (Bestellung anlegen/stornieren), ist aber nicht als API veroeffentlicht.
- Die in Docstrings erwaehnte API (`GET /api`) und CLI sind nicht implementiert. Es existiert keine startbare Anwendung.

### 3.3 Validierung und Sicherheit

- SQL-Werte werden durchgehend parametrisiert; Tabellen-, Spalten- und Sortierbezeichner stammen aus der Registry.
- `validation.py` prueft Pflichtfelder, Laengen, Wertebereiche, Auswahlwerte und Schreibbarkeit.
- Bestaetigter Fehler: Bool-Filter werden nicht konvertiert; `aktiv='true'` liefert 0 statt 2 Treffer (siehe `fixes.md`).
- Keine Authentifizierung/Autorisierung; fuer eine lokale Einzelplatz-App vertretbar, fuer Mehrbenutzerbetrieb nicht ausreichend.

### 3.4 Betriebsfaehigkeit

- Keine `requirements.txt`, kein Paket-Einstiegspunkt, keine Tests, kein Startskript.
- Relative Python-Imports setzen einen Paketkontext voraus; ein direkter Start als Anwendung ist nicht vorgesehen.
- Die Vorgabe „self-hosted Node.js mittels npm, startbar ueber index.html“ ist mit den Originaldateien nicht erfuellbar.

## 4. Eignung nach Zielbild

| Verwendungszweck | Eignung |
|---|---|
| Unveraendertes Fachmodell fuer GitHub-Accounts | Nein |
| Vorlage fuer generische CRUD-, Validierungs- und Transaktionsmuster | Ja |
| Unveraendert startbare Verwaltungs-App | Nein |
| Ausgangspunkt fuer eine neue Implementierung unter `app/` | Ja, als Referenz |
| Erfuellung Node/npm/index.html ohne Zusatzentwicklung | Nein |

## 5. Konsequenz fuer dieses Archiv

1. Die Originaldateien bleiben unveraendert und sind per Vergleich mit dem ZIP nachweisbar identisch.
2. Unter `app/` wurde eine eigenstaendige Node.js-Anwendung mit GitHub-Datenmodell (Accounts, Repositories, Branches, Commits), SQLite-Persistenz, REST-API und `index.html` umgesetzt.
3. Start: `cd app && npm start`, danach `http://localhost:3000/index.html`. Optional `npm run seed` fuer Demo-Daten und `npm test` fuer den Smoke-Test.
4. Festgestellte Fehler und die notwendigen Fixes sind in [`fixes.md`](fixes.md) dokumentiert; die Originaldateien wurden dabei nicht angefasst.

## 6. Gesamturteil

Die Lieferung zeigt handwerklich gute CRUD- und Datenbankgrundlagen, verfehlt aber den fachlichen Auftrag und die geforderte Betriebsform. Sie ist als **Muster fuer eine generische CRUD-Schicht** brauchbar, nicht jedoch als Verwaltungs-App fuer GitHub-Accounts. Die Bewertung gilt ausschliesslich fuer die entpackten Originaldateien; die unter `app/` neu erstellte Anwendung wird davon getrennt betrachtet.
