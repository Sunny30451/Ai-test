-- =====================================================================
-- Referenzschema (SQLite-Dialekt) fuer das CRUD-Interface
-- Anpassungspunkt 1 von 2: Hier das tatsaechliche Schema eintragen.
-- Integritaet im Schema statt nur in der Anwendung:
--   Primaerschluessel, Fremdschluessel, NOT NULL, UNIQUE, CHECK
-- =====================================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------- Kunde
CREATE TABLE IF NOT EXISTS kunde (
    kunde_id    INTEGER PRIMARY KEY,                       -- Surrogatsschluessel
    email       TEXT    NOT NULL UNIQUE COLLATE NOCASE,     -- natuerlicher Schluessel
    name        TEXT    NOT NULL CHECK (length(trim(name)) > 0),
    land        TEXT    NOT NULL DEFAULT 'DE'
                        CHECK (length(land) = 2),           -- ISO-3166-1 alpha-2
    aktiv       INTEGER NOT NULL DEFAULT 1 CHECK (aktiv IN (0, 1)),
    angelegt_am TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- --------------------------------------------------------------- Produkt
CREATE TABLE IF NOT EXISTS produkt (
    produkt_id  INTEGER PRIMARY KEY,
    sku         TEXT    NOT NULL UNIQUE,
    bezeichnung TEXT    NOT NULL CHECK (length(trim(bezeichnung)) > 0),
    preis_cent  INTEGER NOT NULL CHECK (preis_cent >= 0),   -- Geld als Ganzzahl in Cent
    bestand     INTEGER NOT NULL DEFAULT 0 CHECK (bestand >= 0)
);

-- ------------------------------------------------------------- Bestellung
CREATE TABLE IF NOT EXISTS bestellung (
    bestellung_id INTEGER PRIMARY KEY,
    kunde_id      INTEGER NOT NULL
                  REFERENCES kunde (kunde_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    status        TEXT    NOT NULL DEFAULT 'offen'
                  CHECK (status IN ('offen', 'bezahlt', 'versandt', 'storniert')),
    bestellt_am   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Deckt die haeufigste Abfrage ab: Bestellungen eines Kunden, neueste zuerst.
CREATE INDEX IF NOT EXISTS idx_bestellung_kunde_am
    ON bestellung (kunde_id, bestellt_am DESC);

CREATE INDEX IF NOT EXISTS idx_bestellung_status
    ON bestellung (status, bestellt_am DESC);

-- --------------------------------------------------------- Bestellposition
-- n:m-Beziehung Bestellung <-> Produkt mit Beziehungsattributen;
-- zusammengesetzter Primaerschluessel, kein Surrogat noetig.
CREATE TABLE IF NOT EXISTS bestellposition (
    bestellung_id    INTEGER NOT NULL
                     REFERENCES bestellung (bestellung_id) ON DELETE CASCADE,
    produkt_id       INTEGER NOT NULL
                     REFERENCES produkt (produkt_id) ON DELETE RESTRICT,
    menge            INTEGER NOT NULL CHECK (menge > 0),
    einzelpreis_cent INTEGER NOT NULL CHECK (einzelpreis_cent >= 0),
    PRIMARY KEY (bestellung_id, produkt_id)
);

-- Fuer die Rueckwaertsabfrage "in welchen Bestellungen steckt Produkt X".
CREATE INDEX IF NOT EXISTS idx_bestellposition_produkt
    ON bestellposition (produkt_id);

-- ---------------------------------------------------------------- Sichten
-- Lesesicht mit Summe je Bestellung (Aggregation ohne Join-Fan-out,
-- weil je Bestellung genau einmal gerechnet wird).
CREATE VIEW IF NOT EXISTS v_bestellung_summe AS
SELECT b.bestellung_id,
       b.kunde_id,
       b.status,
       b.bestellt_am,
       COUNT(p.produkt_id)                                AS positionen,
       COALESCE(SUM(p.menge), 0)                          AS stueck,
       COALESCE(SUM(p.menge * p.einzelpreis_cent), 0)     AS summe_cent
FROM bestellung AS b
LEFT JOIN bestellposition AS p ON p.bestellung_id = b.bestellung_id
GROUP BY b.bestellung_id, b.kunde_id, b.status, b.bestellt_am;
