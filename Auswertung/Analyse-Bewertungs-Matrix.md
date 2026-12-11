# Analyse-Bewertungs-Matrix

**Version:** 2.0
**Status:** maßgeblich für die abschließende Bewertung aller KI-Testprojekte
**Geltung:** Test-Anforderung, gesendete Prompt(s), ausgelieferte Originaldateien und dokumentierte Fehler

> Diese Matrix verbindet Promptqualität, Anforderungserfüllung, technisches Bewertungs-Resultat und Fehleraufwand zu einem nachvollziehbaren Gesamtergebnis. Die bisherigen Kriterien K1–K6 aus [Bewertungskriterien.md](Bewertungskriterien.md) bleiben als Bewertungs-Resultat **B** Bestandteil dieser Matrix.

---

## 1. Ziel und Grundprinzipien

Die abschließende Bewertung beantwortet vier getrennte Fragen:

1. **War der Prompt geeignet?** – Promptqualität **P**
2. **Wurden die angeforderten Funktionen geliefert?** – Funktionserfüllung **F**
3. **Wie gut ist die technische Umsetzung?** – Bewertungs-Resultat **B** aus K1–K6
4. **Wie gravierend sind die verbleibenden Fehler und wie aufwendig ist ihre Behebung?** – Fehlerqualität **Q**

Ergänzend wird die Reproduzierbarkeit mit **D** bewertet. Der Gesamtscore **G** wird ausschließlich aus diesen fünf Größen berechnet.

### Verbindliche Regeln

- **Getrennte Betrachtung:** Promptmängel werden nicht dem Modell als Implementierungsfehler angerechnet; Implementierungsfehler werden nicht durch eine schlechte Promptbewertung verdeckt.
- **Keine Doppelzählung:** Eine fehlende Funktion wird in **F** bewertet, nicht zusätzlich als Fehler in **Q**. Ein Promptmangel wird in **P** bewertet, nicht zusätzlich als Fehler in **Q**.
- **Original als Bewertungsgegenstand:** Bewertet werden die ausgelieferten Originaldateien. Eine neu unter `app/` erstellte Anwendung kompensiert keine Mängel des Originals.
- **Nachweispflicht:** Jede Bewertung von Funktionen, Fehlern und Promptstellen benötigt eine konkrete Fundstelle oder Testausgabe.
- **Promptbewertung ohne Lösungsbias:** Die Promptqualität wird anhand der Test-Anforderung beurteilt, nicht anhand dessen, was das Modell zufällig richtig erraten hat.
- **Gleichbehandlung:** Innerhalb eines Modellvergleichs dürfen Gewichtung, Schwellenwerte und Fehlerkalibrierung nicht geändert werden.

---

## 2. Ablauf der Analyse

1. Test-Anforderung in einzelne prüfbare Anforderungen/Funktionen zerlegen.
2. Gesendete Prompts den Anforderungen gegenüberstellen und **P** berechnen.
3. Angeforderte Funktionen mit den erbrachten Funktionen vergleichen und **F** berechnen.
4. Technische Qualität mit K1–K6 bewerten und **B** übernehmen.
5. Fehler mit Schweregrad **S** und Behebungsaufwand **A** erfassen und **Q** berechnen.
6. Reproduzierbarkeit/Dokumentation **D** bewerten.
7. **P** und **B** über Differenz und Relationsmatrix interpretieren.
8. Gesamtscore **G** berechnen und Gültigkeits-/KO-Regeln anwenden.

---

## 3. Anforderungs- und Funktionsmatrix

### 3.1 Anforderungen gewichten

Jede Funktion der Test-Anforderung erhält eine Priorität:

| Priorität | Gewicht `g` | Bedeutung |
|---|---:|---|
| Must | 3 | Zwingend für die Zielerreichung |
| Should | 2 | Wichtig, aber nicht allein entscheidend |
| Could | 1 | Optionaler Zusatz |

### 3.2 Promptabdeckung und Erfüllungsgrad

Für jede Anforderung werden zwei getrennte Werte vergeben:

| Wert | Promptabdeckung `a` | Erfüllungsgrad `e` |
|---:|---|---|
| 0 | Nicht im Prompt gefordert | Nicht vorhanden |
| 0,25 | – | Rudimentär/ansatzweise vorhanden |
| 0,5 | Implizit oder unvollständig gefordert | Teilweise vorhanden oder fehlerhaft |
| 0,75 | – | Weitgehend vorhanden, kleinere Lücken |
| 1 | Eindeutig und prüfbar gefordert | Vollständig und nachweisbar erfüllt |

Zusätzlich gelieferte Funktionen werden dokumentiert, aber nicht positiv verrechnet.

### 3.3 Ausfüllbare Matrix

| ID | Angeforderte Funktion / Anforderung | Priorität | Gewicht `g` | Promptabdeckung `a` | Promptstelle | Erfüllungsgrad `e` | Nachweis in der Lieferung | Fehler-ID |
|---|---|---|---:|---:|---|---:|---|---|
| F-01 | {{FUNKTION}} | {{MUST/SHOULD/COULD}} | {{3/2/1}} | {{0/0,5/1}} | {{PROMPT_NR/ABSCHNITT}} | {{0/0,25/0,5/0,75/1}} | {{DATEI/ZEILE/TEST}} | {{FEHLER_ID}} |
| F-02 | {{FUNKTION}} | {{PRIORITAET}} | {{GEWICHT}} | {{WERT}} | {{PROMPTSTELLE}} | {{WERT}} | {{NACHWEIS}} | {{FEHLER_ID}} |

### 3.4 Berechnung

```text
Prompt-Anforderungsabdeckung P1 = 100 × Σ(gᵢ × aᵢ) / Σ(gᵢ)
Funktionserfüllung         F  = 100 × Σ(gᵢ × eᵢ) / Σ(gᵢ)
```

Für die KO-Prüfung wird zusätzlich die Must-Erfüllung berechnet:

```text
F_M = 100 × Σ(gᵢ × eᵢ für Must-Anforderungen) / Σ(gᵢ für Must-Anforderungen)
```

---

## 4. Promptqualität P

### 4.1 Teilkriterien und Gewichtung

| ID | Teilkriterium | Gewicht | Prüffrage |
|---|---|---:|---|
| P1 | Anforderungsabdeckung | 30 % | Enthält der Prompt alle geforderten Funktionen, Randbedingungen und Abgrenzungen? Berechnung aus Abschnitt 3. |
| P2 | Eindeutigkeit und Widerspruchsfreiheit | 20 % | Sind Begriffe, Ziele und Prioritäten eindeutig? Widersprechen sich Angaben oder Prompt-Schritte? |
| P3 | Kontext und Umgebungsangaben | 15 % | Sind Environment, Portal, Inferenz/Ollama-Version, Modell, Dateien und Tools ausreichend beschrieben? |
| P4 | Prüfbarkeit und Ausgabeformat | 20 % | Sind erwartetes Ergebnis, Ausgabeformat, Akzeptanzkriterien und Nachweise klar definiert? |
| P5 | Reproduzierbarkeit | 10 % | Sind Prompt-Abfolge, Version, Parameter, Reasoning-Stufe und Wiederholungen nachvollziehbar? |
| P6 | Angemessenheit und Fairness | 5 % | Ist der Umfang lösbar, frei von irrelevanten Anforderungen und ohne unbeabsichtigte Lösungshinweise? |

Jedes Teilkriterium außer P1 wird mit **0, 25, 50, 75 oder 100 Punkten** bewertet:

| Punkte | Bedeutung |
|---:|---|
| 0 | Nicht vorhanden oder grundlegend ungeeignet |
| 25 | Rudimentär, wesentliche Angaben fehlen |
| 50 | Teilweise brauchbar, deutliche Mehrdeutigkeiten/Lücken |
| 75 | Weitgehend klar, nur kleinere Lücken |
| 100 | Vollständig, eindeutig, prüfbar und reproduzierbar |

```text
P = Σ(Gewichtⱼ × Punkteⱼ) / 100
```

P1 wird aus der Anforderungsmatrix übernommen; P2–P6 werden anhand der Prompts bewertet.

### 4.2 Eignung des Prompts

| P | Eignung | Konsequenz |
|---:|---|---|
| 90–100 | Sehr gut geeignet | Ergebnis gut vergleichbar |
| 75–89 | Gut geeignet | Kleinere Promptschwächen dokumentieren |
| 60–74 | Eingeschränkt geeignet | Ergebnis mit Vorbehalt interpretieren |
| 40–59 | Mangelhaft | Nur eingeschränkt verwertbar; keine verbindliche Modellrangfolge |
| 0–39 | Ungeeignet | Test nicht verwertbar; Prompt überarbeiten und Test wiederholen |

---

## 5. Bewertungs-Resultat B (K1–K6)

B ist die technische Ergebnisqualität und wird nach [Bewertungskriterien.md](Bewertungskriterien.md) berechnet:

| Kriterium | Gewicht in B |
|---|---:|
| K1 Fachliches Datenmodell | 25 % |
| K2 Datenbankentwurf und Integrität | 20 % |
| K3 CRUD-Funktionalität und Schnittstellen | 20 % |
| K4 Validierung und Datensicherheit | 15 % |
| K5 Architektur und Wartbarkeit | 10 % |
| K6 Node/npm/index.html-Betrieb | 10 % |

```text
B = Summe der gewichteten K1–K6-Punkte (0 bis 100)
```

B bewertet die vorhandene Lieferung. Fehlende Funktionen werden zusätzlich in F abgebildet; die beiden Perspektiven sind bewusst getrennt.

---

## 6. Fehler, Schweregrad und Behebungsaufwand

### 6.1 Schweregrad S

| S | Bezeichnung | Kriterium |
|---:|---|---|
| 4 | Kritisch | Datenverlust, schweres Sicherheitsproblem oder zentrale Aufgabe nicht nutzbar; kein Workaround |
| 3 | Schwer | Zentrale Funktion fehlerhaft oder wesentlich vom Ziel abweichend; nur unzumutbarer Workaround |
| 2 | Mittel | Teilfunktion fehlerhaft; begrenzte Auswirkung oder vertretbarer Workaround |
| 1 | Gering | Kleiner Darstellungs-, Dokumentations- oder Komfortfehler ohne wesentliche Funktionsbeeinträchtigung |

### 6.2 Behebungsaufwand A

| A | Aufwand | Typischer Umfang |
|---:|---|---|
| 1 | bis 1 Stunde | Lokalisierte Änderung, einfacher Test |
| 2 | über 1 bis 4 Stunden | Mehrere Dateien oder gezielte Tests |
| 3 | über 4 bis 16 Stunden | Mehrere Komponenten, Migration oder umfangreiche Tests |
| 4 | über 16 Stunden | Architekturänderung, Neuimplementierung oder aufwendige Datenmigration |

Der Aufwand umfasst Analyse, Korrektur, Test und Dokumentation. Bei Unsicherheit wird die höhere Klasse gewählt und als Spanne vermerkt.

### 6.3 Fehler-Aufwand-Matrix

Die Fehlerpunkte ergeben sich aus **R = S × A**:

| Schwere S  Aufwand A | A1 | A2 | A3 | A4 |
|---|---:|---:|---:|---:|
| **S1 – gering** | 1 | 2 | 3 | 4 |
| **S2 – mittel** | 2 | 4 | 6 | 8 |
| **S3 – schwer** | 3 | 6 | 9 | 12 |
| **S4 – kritisch** | 4 | 8 | 12 | 16 |

```text
R  = Σ(Sᵢ × Aᵢ)                 Summe aller Fehlerpunkte
FL = min(100, 5 × R)            Fehlerlast
Q  = 100 − FL                   Fehlerqualität
```

Der Faktor 5 ist die Startkalibrierung und wird innerhalb eines Vergleichs nicht verändert. Ohne Fehler gilt `Q = 100`.

### 6.4 Fehlerliste

| Fehler-ID | Anforderungs-ID | Beschreibung / Nachweis | S | A | R = S×A | Notwendiger Fix | Status |
|---|---|---|---:|---:|---:|---|---|
| E-01 | {{F_ID}} | {{BESCHREIBUNG_FUNDSTELLE}} | {{1–4}} | {{1–4}} | {{PUNKTE}} | {{FIX}} | {{offen/behoben/dokumentiert}} |

### 6.5 Abgrenzungen

- Fehlende Funktionen: nur in **F**, nicht in **Q**.
- Promptmängel: nur in **P**, nicht in **Q**.
- Reine Infrastruktur-/Plattformfehler ohne Bezug zur Lieferung: im Testprotokoll, nicht in **Q**.
- Fehler der Originaldateien bleiben für die Bewertung relevant, auch wenn sie in einer separaten `app/`-Neuimplementierung umgangen wurden.

---

## 7. Reproduzierbarkeit und Dokumentation D

| ID | Prüfpunkt | Punkte |
|---|---|---:|
| D1 | Test-Anforderung, Prompt-Text und Prompt-Abfolge sind versioniert | 0 / 50 / 100 |
| D2 | Environment, Portal, Ollama-Version, Modell/Tag und relevante Parameter sind dokumentiert | 0 / 50 / 100 |
| D3 | Ergebnisdateien, ZIP-Archiv, Branch und Commit sind eindeutig zugeordnet | 0 / 50 / 100 |
| D4 | Reasoning-Stufe, Durchläufe, Zeit-/Token-Budget und Abweichungen sind dokumentiert | 0 / 50 / 100 |
| D5 | Der Test ist mit den dokumentierten Angaben wiederholbar | 0 / 50 / 100 |

```text
D = (D1 + D2 + D3 + D4 + D5) / 5
```

---

## 8. Beziehung zwischen Promptqualität P und Bewertungs-Resultat B

### 8.1 Differenz

```text
Δ = B − P
```

| Δ | Interpretation |
|---:|---|
| Δ ≤ −20 | Das Ergebnis bleibt deutlich hinter dem Potenzial des Prompts zurück. Ursache in Umsetzung/Modell prüfen. |
| −20 < Δ < 20 | Ergebnis und Promptqualität sind weitgehend stimmig. |
| Δ ≥ 20 | Das Ergebnis übertrifft die erkennbare Promptqualität. Robustes Ergebnis möglich; Anforderungen und Lösung manuell gegenprüfen. |

Die Differenz dient der Interpretation und wird **nicht** als zusätzlicher Bonus/Malus verrechnet.

### 8.2 Relationsmatrix

| Promptqualität P  Ergebnis B | B < 60 | 60 ≤ B < 80 | B ≥ 80 |
|---|---|---|---|
| **P ≥ 75** | Geeigneter Prompt, schwaches Ergebnis: Modell-/Umsetzungsdefizite sind gut belastbar. | Geeigneter Prompt, brauchbares Ergebnis: Fehler und Funktionslücken gezielt bewerten. | Valides positives Ergebnis: Anforderung und Lieferung gelten als gut aufeinander abgestimmt. |
| **60 ≤ P < 75** | Ergebnis und Prompt sind verbesserungsbedürftig: Promptschärfung und Wiederholung empfohlen. | Verwertbar mit Vorbehalt: fehlende Promptangaben und Lieferungslücken getrennt dokumentieren. | Gutes Ergebnis trotz Promptschwächen: manuell prüfen, ob Anforderungen vollständig erfasst wurden. |
| **P < 60** | Nicht aussagekräftig: Prompt und/oder Testdesign überarbeiten, Test wiederholen. | Nur eingeschränkt vergleichbar: keine verbindliche Modellrangfolge. | Überraschend gutes Ergebnis: auf versteckte Annahmen prüfen und mit verbessertem Prompt wiederholen. |

---

## 9. Gewichtung und Gesamtscore

### 9.1 Vorgeschlagene Standardgewichtung

| Größe | Inhalt | Gewicht |
|---|---|---:|
| **F** | Funktionserfüllung aus Anforderungsvergleich | **35 %** |
| **B** | Technisches Bewertungs-Resultat K1–K6 | **25 %** |
| **Q** | Fehlerqualität aus Schwere und Behebungsaufwand | **20 %** |
| **P** | Promptqualität | **15 %** |
| **D** | Reproduzierbarkeit und Dokumentation | **5 %** |
| **Gesamt** |  | **100 %** |

**Begründung:** Die gelieferten Funktionen sind das wichtigste Ergebnis (35 %). Technische Qualität (25 %) und Fehlerfolgen (20 %) bewerten die praktische Brauchbarkeit. Die Promptqualität (15 %) sichert die Aussagekraft, dominiert aber nicht die eigentliche Leistung. Dokumentation/Reproduzierbarkeit (5 %) bleibt als notwendiger Qualitätsnachweis sichtbar.

```text
G = 0,35 × F + 0,25 × B + 0,20 × Q + 0,15 × P + 0,05 × D
```

Alle Größen liegen zwischen 0 und 100; G wird auf eine Nachkommastelle gerundet.

### 9.2 Alternative bei Prompt-Evaluation

Steht die Qualität der Prompt-Erstellung selbst im Vordergrund, kann einmalig vor Testbeginn folgende Gewichtung festgelegt werden: **P 35 %, F 30 %, B 15 %, Q 15 %, D 5 %**. Innerhalb eines Vergleichs ist sie für alle Teilnehmer identisch anzuwenden.

---

## 10. Schwellenwerte und Gültigkeitsregeln

| G | Abschließende Eignung |
|---:|---|
| 80–100 | Geeignet |
| 60–79 | Bedingt geeignet |
| 40–59 | Nur eingeschränkt geeignet |
| 0–39 | Nicht geeignet |

Zusätzlich gelten unabhängig vom Zahlenwert:

1. **P < 40:** Test nicht verwertbar; keine Modellrangfolge. Prompt überarbeiten und Test wiederholen.
2. **40 ≤ P < 60:** Ergebnis nur eingeschränkt verwertbar; G wird höchstens mit 59 ausgewiesen.
3. **K1 = 0:** Urteil „nicht direkt als GitHub-Account-Verwaltung geeignet“.
4. **F_M < 50:** Weniger als die Hälfte der Must-Funktionen erfüllt; Urteil „nicht geeignet“.
5. **Ungelöster Fehler S4:** Urteil höchstens „bedingt geeignet“ (G ≤ 79).

---

## 11. Ausfüllbare Abschlussübersicht

| Größe | Wert (0–100) | Gewicht | Beitrag |
|---|---:|---:|---:|
| P – Promptqualität | {{P}} | 15 % | {{P_BEITRAG}} |
| F – Funktionserfüllung | {{F}} | 35 % | {{F_BEITRAG}} |
| B – Bewertungs-Resultat K1–K6 | {{B}} | 25 % | {{B_BEITRAG}} |
| Q – Fehlerqualität | {{Q}} | 20 % | {{Q_BEITRAG}} |
| D – Reproduzierbarkeit/Dokumentation | {{D}} | 5 % | {{D_BEITRAG}} |
| **G – Gesamtscore** |  | **100 %** | **{{G}}** |

| Prüfpunkt | Ergebnis |
|---|---|
| Δ = B − P | {{DELTA}} |
| Interpretation nach Relationsmatrix | {{RELATION}} |
| Must-Erfüllung F_M | {{F_M}} |
| Offene S4-Fehler | {{S4_OFFEN}} |
| Gültigkeits-/KO-Regeln angewendet | {{GATES}} |
| **Abschließendes Urteil** | **{{URTEIL}}** |

---

## 12. Rechenbeispiel

Gegeben: `P = 82`, `F = 60`, `B = 48`, zwei Fehler mit `S×A = 4×2 = 8` und `2×3 = 6`, sowie `D = 80`.

```text
R  = 8 + 6 = 14
FL = min(100, 5 × 14) = 70
Q  = 100 − 70 = 30
G  = 0,15×82 + 0,35×60 + 0,25×48 + 0,20×30 + 0,05×80
   = 12,3 + 21 + 12 + 6 + 4
   = 55,3
Δ  = 48 − 82 = −34
```

**Interpretation:** Der Prompt war gut, das Ergebnis bleibt jedoch deutlich hinter seinem Potenzial zurück. Der Gesamtscore von 55,3 bedeutet „nur eingeschränkt geeignet“.

---

## 13. Weitere Kriterien und Kennzahlen

Folgende Größen werden empfohlen, aber standardmäßig **nicht** in G eingerechnet:

- **Effizienz:** Laufzeit, Tokenverbrauch und Kosten je Durchlauf; nur bei vergleichbarer Hardware/Reasoning-Stufe gegenüberstellen.
- **Wiederholungskonsistenz:** Streuung der Ergebnisse über mehrere Durchläufe; bei nur einem Durchlauf nicht bewerten.
- **Zusatzfunktionen:** Qualitativ ausweisen, kein Bonus auf G.
- **Sicherheits- und Datenschutzbefunde:** Zusätzlich als S3/S4-Fehler erfassen; kritische Befunde lösen die Gültigkeitsregel aus.

Diese Kennzahlen verhindern, dass ein hoher Gesamtscore wichtige betriebliche Unterschiede verdeckt.
