"""Fachlogik ueber dem CRUD-Repository: mehrzeilige, atomare Vorgaenge.

Diese Funktionen zeigen den Umgang mit Transaktionen: Entweder wird der
Bestellkopf mit allen Positionen gespeichert oder gar nichts.
"""

from __future__ import annotations

from typing import Any, Mapping, Sequence

from .database import Database
from .repository import Conflict, NotFound, Repository
from .validation import ValidationError


def bestellung_anlegen(
    db: Database,
    kunde_id: Any,
    positionen: Sequence[Mapping[str, Any]],
    *,
    status: str | None = None,
) -> dict[str, Any]:
    """Bestellkopf und Positionen in einer Transaktion anlegen.

    Fehlt `einzelpreis_cent` in einer Position, wird der aktuelle Produktpreis
    uebernommen (Preis wird in der Position festgeschrieben, damit spaetere
    Preisänderungen die Historie nicht verfaelschen).
    """
    if not positionen:
        raise ValidationError({"_": "mindestens eine Position erforderlich"})

    kunden = Repository.for_name(db, "kunde")
    bestellungen = Repository.for_name(db, "bestellung")
    positionen_repo = Repository.for_name(db, "bestellposition")
    produkte = Repository.for_name(db, "produkt")

    if not kunden.exists(kunde_id):
        raise NotFound(f"kunde {kunde_id} nicht gefunden")

    kopf_payload: dict[str, Any] = {"kunde_id": kunde_id}
    if status is not None:
        kopf_payload["status"] = status

    with db.transaction():
        kopf = bestellungen.create(kopf_payload)
        for position in positionen:
            daten = dict(position)
            if daten.get("einzelpreis_cent") is None:
                produkt = produkte.get(daten.get("produkt_id"))
                daten["einzelpreis_cent"] = produkt["preis_cent"]
            daten["bestellung_id"] = kopf["bestellung_id"]
            positionen_repo.create(daten)
        ergebnis = bestellungen.get(kopf["bestellung_id"])
    return ergebnis


def bestellung_stornieren(db: Database, bestellung_id: Any) -> dict[str, Any]:
    """Statuswechsel mit Pruefung im selben atomaren Block.

    Lesen-Aendern-Schreiben ausserhalb einer Transaktion ist ein klassisches
    Lost Update; hier haelt BEGIN IMMEDIATE die Sperre bis zum COMMIT.
    """
    bestellungen = Repository.for_name(db, "bestellung")
    with db.transaction():
        kopf = bestellungen.get(bestellung_id)
        if kopf["status"] == "storniert":
            raise Conflict("Bestellung ist bereits storniert")
        if kopf["status"] == "versandt":
            raise Conflict("versandte Bestellung kann nicht storniert werden")
        ergebnis = bestellungen.update(bestellung_id, {"status": "storniert"})
    return ergebnis


def bestellsumme(db: Database, bestellung_id: Any) -> dict[str, Any]:
    """Auswertung ueber die Sicht v_bestellung_summe (Aggregation ohne Fan-out)."""
    zeile = db.query_one(
        "SELECT bestellung_id, kunde_id, status, positionen, stueck, summe_cent "
        "FROM v_bestellung_summe WHERE bestellung_id = ?",
        [bestellung_id],
    )
    if zeile is None:
        raise NotFound(f"bestellung {bestellung_id} nicht gefunden")
    return zeile
