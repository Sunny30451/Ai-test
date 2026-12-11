# Pipeline – Automatisierte Verarbeitung von ZIP-Archiven

**Version:** 1.0
**Trigger:** Upload eines ZIP-Archivs mit einem LLM-Resultat der fest definierten Prompt-Abfolge
**Repository:** `Sunny30451/Ai-test` (Remote ggf. `Sunny30451/Ai-test.git`)
**Basis-Branch:** `develop`
**Ziel:** Jedes Archiv wird reproduzierbar als eigener Branch mit eigenem Ordner abgelegt, bewertet, als Node/npm-App lauffaehig gemacht, getestet und gepusht.

## 1. Verbindliche Ergebnisse je Upload

| Ergebnis | Pfad / Name |
|---|---|
| Eigener Branch | `<Archivname>`, erstellt von `develop` |
| Entpackter Originalinhalt | `<Archivname>/` |
| Original-Archiv | `<Archivname>/zip/<Archivdatei>.zip` |
| Bewertung | `<Archivname>/Analyse/Bewertung.md` |
| To-do-Liste | `<Archivname>/Analyse/To-do-Liste.md` |
| Fehler-/Fix-Liste | `<Archivname>/Analyse/fixes.md`, nur bei festgestellten Fehlern |
| Lauffaehige App | `<Archivname>/app/` mit `package.json`, `server.js`, `index.html`, Tests |
| Veroeffentlichung | Commits und Push des Archiv-Branches nach `origin` |

## 2. Namens- und Sicherheitsregeln

1. `<Archivname>` ist der Dateiname des Uploads **ohne die letzte Endung `.zip`**.
   Beispiel: `ds41flash.zip` → Branch `ds41flash`, Ordner `ds41flash`, Archiv `ds41flash/zip/ds41flash.zip`.
2. Der Name wird nicht stillschweigend umbenannt. Er muss als Git-Branch und Verzeichnisname zulaessig sein (`git check-ref-format --branch`). Andernfalls: abbrechen und Rueckfrage stellen.
3. Ein bereits vorhandener Branch oder Ordner wird **niemals ueberschrieben**. In diesem Fall stoppen und klaeren, ob fortgesetzt oder ein neuer Name verwendet wird.
4. ZIP-Eintraege mit absoluten Pfaden, `..`-Segmenten, Symlinks oder reservierten Zielkollisionen (`zip/`, `Analyse/`, `app/` im Archiv) sind abzulehnen.
5. Die Originaldateien werden ausschliesslich gelesen. Tests, die Schreibartefakte erzeugen koennten (z. B. `__pycache__`), laufen nur in einem temporaeren Verzeichnis oder mit deaktiviertem Bytecode-Schreiben.
6. Temporaeaere Dateien werden aufgeraeumt; laufende Testserver werden beendet. Keine fremden Prozesse beenden.

## 3. Ablaufuebersicht

```text
Upload
  -> P01 Archiv validieren
  -> P02 Repository/Branch vorbereiten
  -> P03 Namen und Ziel pruefen
  -> P04 Branch von develop erstellen
  -> P05 Entpacken und ZIP ablegen
  -> P06 Originalidentitaet pruefen
  -> P07 Archivstand committen und pushen
  -> P08 Dateien analysieren
  -> P09 Bewertung erstellen
  -> P10 To-do-Liste erstellen
  -> P11 App unter app/ implementieren
  -> P12 Tests und Startpruefung
  -> P13 fixes.md bei Fehlern erstellen
  -> P14 Qualitaetsgate
  -> P15 Analyse/App committen und pushen
  -> P16 Abschlussbericht
```

## 4. Detaillierte Arbeitsschritte

### P00 – Upload uebernehmen

**Aktion:** Den vom System gespeicherten, unveraenderlichen Upload-Pfad und den Originaldateinamen uebernehmen. Die Datei nie direkt am Attachment-Pfad veraendern.

**Ergebnis:** `ZIP_PATH`, `ZIP_FILE` (z. B. `ds41flash.zip`), `NAME` (z. B. `ds41flash`).

### P01 – Archiv validieren

**Aktion:**
- `file "$ZIP_PATH"` und SHA-256 bilden.
- `unzip -t "$ZIP_PATH"` ausfuehren.
- Eintraege mit `unzip -Z1 "$ZIP_PATH"` auflisten.
- Pfad-Traversal, absolute Pfade, Symlinks, Verschluesselung und reservierte Zielkollisionen pruefen.

**Abbruch:** Archiv ist beschaedigt, verschluesselt, leer oder enthaelt unsichere/reservierte Pfade. Keine Datei ins Repository schreiben.

**Ergebnis:** Archiv ist entpackbar; Pruefsumme und Dateiliste liegen fuer die Dokumentation vor.

### P02 – Repository vorbereiten

**Aktion:**
- Ist noch kein Repository vorhanden: `git clone <repo-url> .`
- Andernfalls: `git fetch origin` und sicherstellen, dass der Arbeitsbaum keine fremden/uncommitteten Aenderungen enthaelt.
- `develop` muss als `origin/develop` existieren.

**Abbruch:** Unklarer Arbeitsbaum, fehlender `develop`-Branch oder kein Zugriff. Keine fremden Aenderungen ueberschreiben.

### P03 – Name und Ziel pruefen

**Aktion:**
- `NAME` aus dem Dateinamen ohne letzte `.zip`-Endung ableiten.
- `git check-ref-format --branch "$NAME"` ausfuehren.
- Pruefen: lokaler Branch, Remote-Branch und Zielordner existieren noch nicht.

**Abbruch:** Name ungueltig oder Ziel vorhanden. Kein automatisches Loeschen und kein Force-Push.

### P04 – Archiv-Branch erstellen

**Aktion:**

```bash
git checkout develop
git pull --ff-only origin develop
git checkout -b "$NAME" origin/develop
```

**Ergebnis:** Der neue Branch basiert exakt auf dem aktuellen `develop`.

### P05 – Ordner anlegen, Inhalt entpacken, ZIP ablegen

**Aktion:**

```bash
mkdir -p "$NAME/zip"
unzip -q "$ZIP_PATH" -d "$NAME"
cp "$ZIP_PATH" "$NAME/zip/$ZIP_FILE"
```

- Die interne Ordnerstruktur des Archivs bleibt erhalten; nicht flachziehen und nicht umsortieren.
- Das ZIP selbst wird nicht mit entpackt und liegt nur unter `zip/`.

**Ergebnis:** `<Archivname>/` enthaelt den Originalinhalt und `zip/<Archivdatei>.zip`.

### P06 – Originalidentitaet pruefen

**Aktion:**
- Archiv zusaetzlich in ein temporaeres Verzeichnis entpacken.
- Entpackten Inhalt mit dem Zielordner vergleichen, wobei nur der neu angelegte Ordner `zip/` ausgenommen wird:

```bash
tmp=$(mktemp -d)
unzip -q "$ZIP_PATH" -d "$tmp"
diff -r "$tmp" "$NAME" --exclude=zip
rm -rf "$tmp"
```

**Abbruch:** Abweichungen, fehlende Dateien oder unerwartete Zusatzdateien. Erst Ursache klaeren.

**Ergebnis:** Nachweis `ORIGINALS_UNCHANGED`. Der Vergleich wird am Ende nach allen Tests wiederholt.

### P07 – Archivstand committen und pushen

**Aktion:**

```bash
git add "$NAME"
git commit -m "Add $NAME result archive and extracted contents"
git push -u origin "$NAME"
```

Falls keine Git-Identitaet gesetzt ist, nur **repository-lokal** eine neutrale Agent-Identitaet setzen; niemals global.

**Ergebnis:** Original und ZIP sind sicher auf dem eigenen Branch versioniert.

### P08 – Dateien analysieren

**Aktion:**
- Alle Originaldateien vollstaendig lesen (Dateiliste, Groessen, Sprachen).
- Datenmodell, Entitaeten, Beziehungen, CRUD-Abdeckung, Validierung, Sicherheit, Architektur und Startfaehigkeit erfassen.
- Belege mit Dateiname/Zeile oder Befehl/Testausgabe notieren.
- Syntax-/Verhaltenstests nur auf einer temporaeren Kopie oder ohne Schreibartefakte ausfuehren.

**Ergebnis:** Befundliste fuer Bewertung, To-do-Liste und ggf. `fixes.md`.

### P09 – Bewertung erstellen

**Aktion:**
- `Auswertung/Bewertung-Template.md` nach `<Archivname>/Analyse/Bewertung.md` uebernehmen.
- Kriterien, Gewichte und Berechnung aus `Auswertung/Bewertungskriterien.md` anwenden.
- Zusaetzlich `Auswertung/Analyse-Bewertungs-Matrix.md` anwenden: Anforderungs-/Funktionsmatrix, Promptqualitaet P, Funktionserfuellung F, Fehlerqualitaet Q, Reproduzierbarkeit D und Gesamtscore G berechnen.
- Prompt-Ergebnis-Relation (Delta = B - P) und alle Gueltigkeits-/KO-Regeln ausweisen.
- Alle Platzhalter ersetzen; Noten mit Belegen begruenden; Punkte und Summen nachrechnen.
- Die neu zu erstellende App nicht in die Note einrechnen.

**Ergebnis:** Vollstaendige `Bewertung.md` inklusive SHA-256, Datum, Branch und Gesamturteil.

### P10 – To-do-Liste erstellen

**Aktion:**
- `Auswertung/To-do-Template.md` nach `<Archivname>/Analyse/To-do-Liste.md` uebernehmen.
- Schritte an den tatsaechlichen Stack anpassen, ohne die Zielvorgaben zu aendern: Originale unveraendert, Implementierung nur unter `app/`, npm-Start, `index.html`.

**Ergebnis:** Konkrete, kurze Start-To-do-Liste mit Befehlen und Status.

### P11 – App unter `app/` implementieren

**Aktion:**
- `app/` neu anlegen. Keine Datei ausserhalb von `app/` und `Analyse/` erstellen oder aendern (Ausnahme: versionierte Archiv-/ZIP-Dateien aus P05).
- Mindestumfang:
  - `package.json` mit `npm start`, sinnvollen optionalen Skripten `seed` und `test`,
  - Node-HTTP-Server (keine externen Abhaengigkeiten, sofern praktikabel),
  - GitHub-Schema: Accounts, Repositories, Branches, Commits,
  - REST-CRUD-Endpunkte und Validierung,
  - `index.html` als Startoberflaeche, zugehoerige JS/CSS-Dateien,
  - SQLite-/Datenbankdatei nur unter `app/data/`, durch `.gitignore` ausgeschlossen,
  - Smoke-Tests unter `app/test/`.
- Fehlende Fachlichkeit der Originale wird in der App neu implementiert, nicht durch Patchen der Originale.

**Ergebnis:** Die App ist unabhaengig vom Original lauffaehig und erfuellt das Zielbild.

### P12 – Tests und Startpruefung

**Aktion:**

```bash
cd "$NAME/app"
npm test
# Server mit Test-Datenbank und freiem Port starten
npm start
# HTTP pruefen: /, /index.html, /app.js, /style.css, /api
# CRUD pruefen: POST, GET, PUT, DELETE; 400/404/409-Faelle
# Server wieder beenden
```

- Tests verwenden temporaere Datenbanken, keine produktiven Daten und keine echten Tokens.
- Anschliessend P06 wiederholen und sicherstellen, dass keine Testartefakte in den Originalordnern liegen.

**Abbruch/Fix:** Fehler beheben (nur in `app/`), Tests wiederholen und den Vorgang in `fixes.md` dokumentieren.

### P13 – `fixes.md` erstellen (bedingt)

**Aktion:**
- Bei mindestens einem festgestellten Fehler/Hindernis: `Auswertung/Fix-Template.md` nach `<Archivname>/Analyse/fixes.md` uebernehmen.
- Je Eintrag: fortlaufende Nummer, Fundstelle/Nachweis, Fehler, Auswirkung, notwendiger Fix, Status.
- Explizit kennzeichnen, ob ein Fix nur dokumentiert oder unter `app/` neu umgesetzt wurde.
- Wurden keine Fehler festgestellt, wird keine `fixes.md` erzeugt.

**Ergebnis:** Nachvollziehbare Fehlerliste ohne Aenderung der Originale.

### P14 – Qualitaetsgate

Vor dem zweiten Commit muessen alle Punkte erfuellt sein:

- [ ] Branch und Ordnername entsprechen dem Archivnamen.
- [ ] Originaldateien sind nachweislich unveraendert (P06 wiederholt).
- [ ] ZIP liegt ausschliesslich unter `<Archivname>/zip/`.
- [ ] `Bewertung.md` enthaelt keine Platzhalter; P, F, B, Q, D und G sind korrekt berechnet; Prompt-Ergebnis-Relation und Gueltigkeitsregeln sind geprueft.
- [ ] `To-do-Liste.md` beschreibt den tatsaechlichen Start.
- [ ] `fixes.md` existiert genau dann, wenn Fehler festgestellt wurden.
- [ ] `app/package.json` ist gueltig; `npm start` funktioniert; `index.html` wird ausgeliefert.
- [ ] CRUD-Smoke-Tests bestehen; Server/Prozesse und Testdatenbanken sind aufgeraeumt.
- [ ] `app/data/`, `node_modules/`, Logs, `__pycache__` und temporaere Dateien sind nicht versioniert.
- [ ] Es sind keine echten Zugangsdaten, Tokens oder persoenlichen Daten enthalten.

### P15 – Analyse und App committen/pushen

**Aktion:**

```bash
git add "$NAME/Analyse" "$NAME/app"
git commit -m "Add analysis, to-do list, fixes and Node CRUD app for $NAME"
git push origin "$NAME"
```

**Ergebnis:** Bewertungs- und App-Stand sind auf `origin/<Archivname>` verfuegbar.

### P16 – Abschlussbericht

**Aktion:** Dem Nutzer knapp melden:
- Branch, Commit(s), Archivname und Pruefsumme,
- Gesamtbewertung und wichtigster Befund,
- Links auf `Bewertung.md`, `To-do-Liste.md` und ggf. `fixes.md`,
- Startbefehl und Testergebnis,
- Bestaetigung, dass die Originaldateien unveraendert sind.

## 5. Fehler- und Abbruchmatrix

| Ereignis | Verhalten |
|---|---|
| ZIP beschaedigt/verschluesselt/unsicher | Vor Branch-/Ordnererstellung abbrechen und Befund melden. |
| Branch/Ordner existiert bereits | Nicht ueberschreiben; Zustand pruefen und Rueckfrage stellen. |
| Archiv enthaelt `app/`, `Analyse/` oder `zip/` | Zielkollision melden; keine Dateien ueberschreiben. |
| Originalvergleich schlaegt fehl | Keine Bewertung/App auf unklarem Stand; Ursache beheben. |
| Tests der neuen App schlagen fehl | Fix nur in `app/`, dokumentieren, Tests wiederholen. |
| Push/Authentifizierung schlaegt fehl | Commit lokal belassen, Fehler melden; kein Force-Push. |
| Unerwartete fremde Aenderungen im Arbeitsbaum | Stoppen; fremde Aenderungen weder loeschen noch committen. |

## 6. Wiederaufnahme und Idempotenz

- Jeder Schritt prueft zuerst den Ist-Zustand. Ein bereits erfolgreich abgeschlossener Schritt wird nicht wiederholt, sofern seine Ergebnisse unveraendert sind.
- Nach einem Abbruch wird auf dem vorhandenen Archiv-Branch fortgesetzt; es wird kein zweiter Branch mit gleichem Namen erzeugt.
- Destruktive Aktionen (Loeschen/Ueberschreiben bestehender Branches/Ordner) sind nicht Teil der Pipeline und erfordern eine ausdrueckliche Nutzerentscheidung.

## 7. Referenzbeispiel

| Schritt | Ergebnis fuer `ds41flash.zip` |
|---|---|
| Branch | `ds41flash` von `develop` |
| Archiv | `ds41flash/zip/ds41flash.zip` |
| Original | `ds41flash/crud/` (unveraendert) |
| Bewertung | `ds41flash/Analyse/Bewertung.md` |
| To-do | `ds41flash/Analyse/To-do-Liste.md` |
| Fixes | `ds41flash/Analyse/fixes.md` |
| App | `ds41flash/app/`, Start mit `npm start` |
| Pruefung | 6 Smoke-Tests bestanden; Originalvergleich identisch |
