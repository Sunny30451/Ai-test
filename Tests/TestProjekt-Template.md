# Test-Projekt-Template

> **Version:** 1.0
> **Zweck:** Einheitliche Definition eines KI-Testprojekts vor der Durchfuehrung.
> **Ausfuellen:** Alle Platzhalter `{{...}}` ersetzen. Nicht benoetigte optionale Felder mit `–` kennzeichnen. Pflichtangaben sind mit `*` markiert.

## 1. Titel

| Feld | Angabe |
|---|---|
| **Titel*** | {{TITEL}} |
| Kurzbeschreibung | {{KURZBESCHREIBUNG}} |
| Projekt-ID | {{PROJEKT_ID}} |
| Status | {{STATUS: geplant / in Arbeit / pausiert / abgeschlossen}} |
| Verantwortlich | {{VERANTWORTLICH}} |
| Testzeitraum | {{STARTDATUM}} bis {{ENDDATUM}} |

## 2. Wo wird getestet? (Environment / Portal)

| Feld | Angabe | Erlaeuterung |
|---|---|---|
| **Environment*** | {{ENVIRONMENT}} | z. B. lokal, Skill-Runner, Server, Cloud, isolierte VM |
| **Portal*** | {{PORTAL}} | z. B. Skill-Hub, Skillportal, Ollama-Oberflaeche, API |
| URL / Zugriffspunkt | {{URL_ODER_ENDPOINT}} | Ohne Zugangsdaten oder Tokens |
| Runner / Host | {{RUNNER_HOST}} | Name und Version der ausfuehrenden Umgebung |
| Betriebssystem / Hardware | {{OS_HARDWARE}} | CPU, RAM, GPU/VRAM, falls relevant |
| Netzwerk / Isolation | {{NETZWERK_ISOLATION}} | Internetzugang, erlaubte Tools, Sandbox |
| Konfiguration / Profil | {{KONFIGURATION}} | Verweis auf Profil, Environment-Datei oder Einstellungen |

## 3. Woran wird getestet? (Inferenz / Ollama-Version)

| Feld | Angabe | Erlaeuterung |
|---|---|---|
| **Inferenz-Anbieter*** | {{INFERENZ_ANBIETER}} | Standard: Ollama; Abweichungen begruenden |
| **Ollama-Version*** | {{OLLAMA_VERSION}} | Ausgabe von `ollama --version` |
| Ollama-Endpunkt | {{OLLAMA_ENDPOINT}} | z. B. `http://localhost:11434` |
| **Modell / Tag*** | {{MODELL_TAG}} | Exakter Modellname inkl. Tag |
| Modellgroesse / Quantisierung | {{MODELLGROESSE_QUANTISIERUNG}} | Falls verfuegbar |
| Kontextfenster | {{KONTEXTGROESSE}} | Konfigurierte Groesse in Tokens |
| Modell-Stand / Digest | {{MODELL_DIGEST}} | Zur Reproduktion des Modellstands |
| Weitere Inferenzparameter | {{INFERENZ_PARAMETER}} | z. B. Temperature, Top-p, Seed, Wiederholungen |

## 4. Was wird getestet? (Skill / Harness / ohne – nur Modell)

**Primaere Testvariante*** (eine Variante auswaehlen; weitere Varianten in der Teilnehmerliste fuehren):

- [ ] **Skill** – ein bestimmter Skill wird mit dem Modell getestet.
- [ ] **Harness** – das Zusammenspiel von Modell und Harness wird getestet.
- [ ] **Ohne – nur Modell** – das Modell wird ohne Skill und ohne Harness getestet.

| Feld | Angabe |
|---|---|
| Testvarianten-ID | {{VARIANTEN_ID}} |
| Skill-Name / Quelle / Version | {{SKILL_NAME_QUELLE_VERSION}} |
| Harness-Name / Version | {{HARNESS_NAME_VERSION}} |
| Harness-Konfiguration | {{HARNESS_KONFIGURATION}} |
| Systemprompt / Agentenprofil | {{SYSTEMPROMPT_PROFIL}} |
| Eingebundene Tools / MCP-Server | {{TOOLS_MCP}} |
| Zusatzmaterial / Dateien | {{ZUSATZMATERIAL}} |

## 5. Was wird als Ergebnis erwartet? (Aufgabe / Ziel)

| Feld | Angabe |
|---|---|
| **Aufgabe*** | {{AUFGABE}} |
| **Ziel*** | {{ZIEL}} |
| **Erwartetes Ergebnis*** | {{ERWARTETES_ERGEBNIS}} |
| Liefergegenstand / Ausgabeformat | {{LIEFERGEGENSTAND_FORMAT}} |
| Nicht-Ziele / Abgrenzung | {{NICHT_ZIELE}} |
| Abbruchkriterien | {{ABBRUCHKRITERIEN}} |

### Akzeptanzkriterien

| ID | Kriterium | Messgroesse / Nachweis | Sollwert |
|---|---|---|---|
| AK-01 | {{AK_01_BESCHREIBUNG}} | {{AK_01_NACHWEIS}} | {{AK_01_SOLLWERT}} |
| AK-02 | {{AK_02_BESCHREIBUNG}} | {{AK_02_NACHWEIS}} | {{AK_02_SOLLWERT}} |
| AK-03 | {{AK_03_BESCHREIBUNG}} | {{AK_03_NACHWEIS}} | {{AK_03_SOLLWERT}} |

## 6. Was wird als Prompt gesendet?

| Feld | Angabe |
|---|---|
| Prompt-ID / Version | {{PROMPT_ID_VERSION}} |
| Prompt-Abfolge | {{PROMPT_ABFOLGE}} |
| Sprache | {{PROMPT_SPRACHE}} |
| Systemprompt | {{SYSTEMPROMPT_ODER_VERWEIS}} |
| Kontext / Anhaenge | {{KONTEXT_ANHAENGE}} |
| Unveraenderlichkeit | Der Prompt wird fuer alle Teilnehmer identisch verwendet; Abweichungen werden protokolliert. |

### Prompt-Abfolge

| Nr. | Prompt-Name / Zweck | Eingaben / Dateien | Erwartetes Teilergebnis |
|---:|---|---|---|
| 1 | {{PROMPT_1_ZWECK}} | {{PROMPT_1_EINGABEN}} | {{PROMPT_1_TEILERGEBNIS}} |
| 2 | {{PROMPT_2_ZWECK}} | {{PROMPT_2_EINGABEN}} | {{PROMPT_2_TEILERGEBNIS}} |

### Prompt-Text

#### Prompt 1

```text
{{PROMPT_1_TEXT}}
```

#### Prompt 2 (optional)

```text
{{PROMPT_2_TEXT}}
```

## 7. Wie viel Aufwand wird betrieben? (Reasoning-Stufe)

| Feld | Angabe | Erlaeuterung |
|---|---|---|
| **Reasoning-Stufe*** | {{REASONING_STUFE}} | niedrig / mittel / hoch / benutzerdefiniert |
| Anbieterspezifischer Wert | {{REASONING_WERT}} | z. B. Reasoning-Effort, Thinking-Budget |
| Anzahl Durchlaeufe | {{ANZAHL_DURCHLAEUFE}} | Wiederholungen je Teilnehmer |
| Zeitlimit | {{ZEITLIMIT}} | Maximaldauer je Durchlauf |
| Token-Budget | {{TOKEN_BUDGET}} | Ein-/Ausgabe bzw. Gesamtbudget |
| Max. Iterationen / Tool-Aufrufe | {{MAX_ITERATIONEN_TOOLS}} | Begrenzung des agentischen Aufwands |
| Geschaetzter Personalaufwand | {{PERSONALAUFWAND}} | Stunden fuer Vorbereitung, Test und Auswertung |
| Begruendung des Aufwands | {{AUFWANDSBEGRUENDUNG}} | Warum diese Stufe und dieses Budget? |

## 8. Wer wird getestet? (Teilnehmerliste)

| Teilnehmer-ID | Teilnehmer / Modell / Variante | Typ | Version / Stand | Reasoning-Stufe | Status |
|---|---|---|---|---|---|
| T-01 | {{TEILNEHMER_1}} | {{TYP_1: Modell / Skill / Harness / Mensch}} | {{VERSION_1}} | {{REASONING_1}} | {{STATUS_1}} |
| T-02 | {{TEILNEHMER_2}} | {{TYP_2}} | {{VERSION_2}} | {{REASONING_2}} | {{STATUS_2}} |
| T-03 | {{TEILNEHMER_3}} | {{TYP_3}} | {{VERSION_3}} | {{REASONING_3}} | {{STATUS_3}} |

## 9. Ergebnis und Ablage (nach dem Test)

| Feld | Angabe |
|---|---|
| Ergebnisordner / Branch | {{ERGEBNISORDNER_BRANCH}} |
| ZIP-Archiv | {{ZIP_ARCHIV}} |
| Bewertung / Testprotokoll | {{BEWERTUNG_PROTOKOLL}} |
| Gesamtergebnis | {{GESAMTERGEBNIS}} |
| Abweichungen vom Template | {{ABWEICHUNGEN}} |
| Naechste Schritte | {{NAECHSTE_SCHRITTE}} |
