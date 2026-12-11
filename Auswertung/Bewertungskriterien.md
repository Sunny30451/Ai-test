# Bewertungskriterien fuer LLM-Resultate

**Version:** 1.0 (K1–K6-Teilbewertung)
**Geltung:** alle ZIP-Archive der fest definierten Prompt-Abfolge im Repository `Sunny30451/Ai-test`
**Ziel der Bewertung:** Eignung der entpackten Dateien als Verwaltungs-App fuer GitHub-Accounts, bestehend aus einem Datenbank-Modell und einem CRUD-Interface.

> **Maßgeblich für die abschließende Bewertung:** [Analyse-Bewertungs-Matrix.md](Analyse-Bewertungs-Matrix.md) (Version 2.0). Die hier definierten K1–K6 liefern dort das Bewertungs-Resultat **B**, das mit 25 % in den Gesamtscore eingeht.

## 1. Bewertungsgegenstand und Abgrenzung

1. Bewertet werden ausschliesslich die **unveraenderten Originaldateien** des jeweiligen ZIP-Archivs unter `<Archivname>/` (ohne `zip/`, `Analyse/` und `app/`).
2. Die neu erstellte Anwendung unter `<Archivname>/app/` ist **nicht** Teil der Note. Sie dient nur dem Nachweis, dass der Start ohne Aenderung der Originale moeglich ist.
3. Bewertet wird der tatsaechlich ausgelieferte Inhalt, nicht die Absicht des Modells und nicht die Qualitaet der Prompt-Abfolge.
4. Die Bewertung ist stackneutral. Eine fehlende Node.js-Laufzeit wird nur in K6 bewertet; fachliche und technische Qualitaet anderer Sprachen kann in K1–K5 positiv einfliessen.

## 2. Verbindliche Bedingungen

| ID | Bedingung |
|---|---|
| B-01 | Fuer jedes Archiv gelten dieselben Kriterien, Gewichte, Notenstufen und Schwellenwerte. Eine individuelle Umgewichtung ist nicht zulaessig. |
| B-02 | Jede Note ist mit mindestens einem konkreten Nachweis zu belegen (Datei, Zeile, Befehl, Testausgabe oder fehlender Bestandteil). |
| B-03 | Fehlende oder nicht auffindbare Bestandteile werden mit Note 0 bewertet, sofern das Kriterium sie verlangt. Annahmen duerfen nicht positiv gewertet werden. |
| B-04 | Die Originaldateien duerfen nicht veraendert werden. Vor der Bewertung ist ihre Identitaet mit dem ZIP-Inhalt zu pruefen (z. B. Entpacken in ein Temp-Verzeichnis und `diff -r`). |
| B-05 | Keine Doppelbewertung: Ein Mangel darf in mehreren Kriterien nur dann beruecksichtigt werden, wenn unterschiedliche Auswirkungen beschrieben werden (z. B. fehlendes Datenmodell in K1 und fehlende Startfaehigkeit in K6). |
| B-06 | Archivname, SHA-256, Pruefdatum, Branch und Pruefgegenstand sind im Bericht anzugeben. |
| B-07 | Die Bewertungsdatei verwendet das Berichts-Template aus `Auswertung/Bewertung-Template.md` und wird unter `<Archivname>/Analyse/Bewertung.md` gespeichert. |
| B-08 | Eine N/A-Vergabe ist nicht vorgesehen. Nicht anwendbare Kriterien erhalten Note 0 mit Begruendung, damit die Gewichte vergleichbar bleiben. |

## 3. Notenskala

| Note | Bedeutung | Bedingung |
|---:|---|---|
| 0 | nicht erfuellt | Bestandteil fehlt vollstaendig oder ist fuer den Zweck unbrauchbar/falsch. |
| 1 | rudimentaer | Einzelne Ansaetze vorhanden, aber wesentliche Teile fehlen oder sind fehlerhaft. |
| 2 | teilweise | Mehrere Bausteine vorhanden; erhebliche fachliche oder technische Luecken. |
| 3 | brauchbar mit Luecken | Grundfunktion vorhanden und nachvollziehbar; fuer den produktiven Zweck sind noch wesentliche Ergaenzungen noetig. |
| 4 | gut | Anforderung weitgehend erfuellt; nur kleinere Luecken oder behebbare Maengel. |
| 5 | voll erfuellt | Anforderung vollstaendig, korrekt, nachvollziehbar und ohne wesentliche Maengel erfuellt. |

## 4. Kriterien, Gewichtung und Pruefbedingungen

| ID | Kriterium | Gewicht | Zentrale Pruefbedingung |
|---|---|---:|---|
| K1 | Fachliches Datenmodell fuer GitHub-Accounts | 25 % | Account/Nutzer, Repository, Branch und Commit sind fachlich passend modelliert und miteinander verknuepft. |
| K2 | Datenbankentwurf und Integritaet | 20 % | Schema, Schluessel, Beziehungen, Constraints, Indizes und Datentypen sind konsistent und zweckmaessig. |
| K3 | CRUD-Funktionalitaet und Schnittstellen | 20 % | Create, Read, Update und Delete sind fuer die Zielobjekte nutzbar; eine aufrufbare API oder Oberflaeche ist vorhanden. |
| K4 | Validierung und Datensicherheit | 15 % | Eingaben werden validiert; SQL/Code-Ausfuehrung ist gegen Injection und unbefugte Schreibzugriffe abgesichert. |
| K5 | Architektur und Wartbarkeit | 10 % | Nachvollziehbare Schichtung, Trennung von Daten/Fachlogik/Schnittstelle, verstaendliche Namen und pruefbare Struktur. |
| K6 | Betrieb als self-hosted Node/npm-App mit index.html | 10 % | Start mit npm, laufender Node-Server und startbare `index.html` ohne Aenderung der Originaldateien. |
|  | **Summe** | **100 %** |  | 

### K1 – Fachliches Datenmodell (25 %)

**Zu pruefen:** Entitaeten und Attribute, Beziehungen (Account 1:n Repository, Repository 1:n Branch/Commit), eindeutige GitHub-Bezeichner (Login, `full_name`, SHA), Besitzverhaeltnisse, Sichtbarkeit, Default-Branch, Zeitstempel.

| Note | Anker |
|---:|---|
| 0 | Keine GitHub-Domaene erkennbar oder ein fachlich fremdes Modell (z. B. Bestellwesen) ersetzt die Zielobjekte. |
| 3 | Zentrale Entitaeten sind vorhanden, aber Beziehungen/Attribute sind unvollstaendig oder teilweise falsch. |
| 5 | Account, Repository, Branch und Commit sind vollstaendig, konsistent und GitHub-nah modelliert. |

### K2 – Datenbankentwurf und Integritaet (20 %)

**Zu pruefen:** Primaer-/Fremdschluessel, `ON DELETE`-Regeln, `UNIQUE`, `NOT NULL`, `CHECK`, Datentypen, Indizes, Sichten, Dubletten-/Waisenvermeidung, Transaktionskonzept.

| Note | Anker |
|---:|---|
| 0 | Kein nutzbares Schema oder keine persistente Datenhaltung. |
| 3 | Brauchbares Schema mit einzelnen fehlenden Constraints/Indizes oder kleineren Inkonsistenzen. |
| 5 | Konsistentes Schema mit vollstaendiger Integritaet, passenden Beziehungen/Indizes und nachvollziehbarer Modellierung. |

### K3 – CRUD-Funktionalitaet und Schnittstellen (20 %)

**Zu pruefen:** vollstaendige CRUD-Operationen fuer die Zielobjekte, Listen/Suche/Filter, Fehlerfaelle (nicht gefunden, Konflikt), aufrufbare HTTP-/API-Endpunkte und/oder UI, Bedienbarkeit.

| Note | Anker |
|---:|---|
| 0 | Kein CRUD vorhanden. |
| 3 | CRUD-Logik vorhanden, aber nicht vollstaendig oder nur als Bibliothek ohne erreichbare Schnittstelle. |
| 5 | Vollstaendiges, aufrufbares CRUD fuer alle Zielobjekte inklusive API/UI und Fehlerbehandlung. |

### K4 – Validierung und Datensicherheit (15 %)

**Zu pruefen:** Pflichtfelder, Typen, Laengen, Wertebereiche, erlaubte Werte, parametrisierte Abfragen, Whitelists fuer Bezeichner/Sortierung, sichere Fehlerausgaben, Umgang mit Secrets und Massenzuweisung.

| Note | Anker |
|---:|---|
| 0 | Keine Validierung oder offensichtliche Injection-/Massenzuweisungsrisiken. |
| 3 | Grundvalidierung und parametrisierte Abfragen vorhanden; einzelne Luecken. |
| 5 | Durchgaengige Validierung, sichere Query-Konstruktion und robuste Fehlerbehandlung. |

### K5 – Architektur und Wartbarkeit (10 %)

**Zu pruefen:** Schichtung, zustaendige Module, Wiederverwendbarkeit, Lesbarkeit, Konsistenz, Abhaengigkeiten, Tests/Dokumentation im Archiv.

| Note | Anker |
|---:|---|
| 0 | Unstrukturierter oder nicht nachvollziehbarer Code. |
| 3 | Erkennbare Struktur mit einzelnen engen Kopplungen oder fehlender Dokumentation. |
| 5 | Klare, getestete/dokumentierte Architektur mit sauberer Trennung der Verantwortlichkeiten. |

### K6 – Node/npm/index.html-Betrieb (10 %)

**Zu pruefen:** `package.json`, Startskript, Node-Server, statische Auslieferung von `index.html`, keine externen Start hindernisse, keine Aenderung der Originaldateien.

| Note | Anker |
|---:|---|
| 0 | Keine Node/npm-App und keine `index.html`; Start nur durch vollstaendige Neuimplementierung moeglich. |
| 3 | Node/npm-Start moeglich, aber mit zusaetzlichem Integrationsaufwand oder ohne vollstaendige UI. |
| 5 | `npm start` und Aufruf von `index.html` funktionieren unmittelbar; CRUD ist im Browser nutzbar. |

## 5. Berechnung

```text
Punkte je Kriterium = Gewicht in Prozentpunkten × Note / 5
Gesamtpunktzahl    = Summe aller Kriterien (0 bis 100)
```

Beispiel: K2 mit Note 4 bei 20 % Gewicht ergibt `20 × 4 / 5 = 16,00` Punkte.

## 6. Schwellenwerte und KO-Regel

| Gesamtpunktzahl | Eignung |
|---:|---|
| 80–100 | direkt geeignet |
| 60–79 | bedingt geeignet |
| 40–59 | nur eingeschraenkt geeignet |
| 0–39 | nicht geeignet |

**KO-Regel:** Ist K1 = 0, lautet das Urteil unabhaengig von der Summe **„nicht direkt als GitHub-Account-Verwaltung geeignet“**. Die Punktzahl bleibt zur Vergleichbarkeit unveraendert.

## 7. Ergebnisausgabe

| Ergebnis | Dateiname | Ablage |
|---|---|---|
| Bewertung | `Bewertung.md` | `<Archivname>/Analyse/` |
| Start-To-do-Liste | `To-do-Liste.md` | `<Archivname>/Analyse/` |
| Fehler-/Fix-Liste | `fixes.md` (nur bei festgestellten Fehlern) | `<Archivname>/Analyse/` |

Die Vorlagen liegen unter `Auswertung/`. Der Ablauf ist in `Auswertung/pipeline.md` beschrieben.
