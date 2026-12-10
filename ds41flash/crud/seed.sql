-- Beispieldaten fuer Entwicklung und Tests (nur Testdaten, keine echten Personen).
DELETE FROM bestellposition;
DELETE FROM bestellung;
DELETE FROM produkt;
DELETE FROM kunde;

INSERT INTO kunde (email, name, land, aktiv) VALUES
    ('anna@example.org',  'Anna Berger',  'DE', 1),
    ('bruno@example.org', 'Bruno Kaiser', 'AT', 1),
    ('carla@example.org', 'Carla Simon',  'CH', 0);

INSERT INTO produkt (sku, bezeichnung, preis_cent, bestand) VALUES
    ('SKU-1001', 'Tastatur, mechanisch',   8900,  25),
    ('SKU-1002', 'Maus, ergonomisch',      3400,  60),
    ('SKU-1003', 'Monitor 27 Zoll',       24900,   8);

INSERT INTO bestellung (kunde_id, status) VALUES
    (1, 'bezahlt'),
    (2, 'offen');

INSERT INTO bestellposition (bestellung_id, produkt_id, menge, einzelpreis_cent) VALUES
    (1, 1, 2, 8900),
    (1, 3, 1, 23900),   -- Aktionspreis: weicht bewusst vom Listenpreis ab
    (2, 2, 3, 3400);
