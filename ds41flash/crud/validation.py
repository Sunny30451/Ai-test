"""Validierung der Eingabewerte vor dem Datenbankzugriff.

Zwei Verteidigungslinien: hier (klare Fehlermeldungen je Feld) und im Schema
(CHECK, NOT NULL, UNIQUE, FOREIGN KEY). Die Validierung ersetzt die
Datenbankbedingungen nicht - sie macht sie nur frueh und lesbar.
"""

from __future__ import annotations

from typing import Any, Mapping

from .resources import KIND_BOOL, KIND_INT, KIND_STR, Field, Resource

WAHR = {"1", "true", "t", "ja", "j", "wahr", "yes", "y"}
FALSCH = {"0", "false", "f", "nein", "n", "falsch", "no"}


class ValidationError(ValueError):
    """Eingabefehler mit Zuordnung Feld -> Meldung."""

    def __init__(self, errors: Mapping[str, str]) -> None:
        self.errors = dict(errors)
        super().__init__("; ".join(f"{k}: {v}" for k, v in self.errors.items()))


def _to_int(feld: Field, wert: Any) -> int:
    if isinstance(wert, bool):
        raise ValueError("Ganzzahl erwartet, boolescher Wert erhalten")
    if isinstance(wert, int):
        return wert
    if isinstance(wert, float):
        if not wert.is_integer():
            raise ValueError(f"Ganzzahl erwartet, {wert!r} hat Nachkommastellen")
        return int(wert)
    if isinstance(wert, str):
        try:
            return int(wert.strip(), 10)
        except ValueError:
            raise ValueError(f"Ganzzahl erwartet, erhalten: {wert!r}") from None
    raise ValueError(f"Ganzzahl erwartet, Typ {type(wert).__name__} erhalten")


def _to_bool(wert: Any) -> int:
    """SQLite kennt keinen BOOLEAN-Typ: 0/1 speichern."""
    if isinstance(wert, bool):
        return 1 if wert else 0
    if isinstance(wert, int) and wert in (0, 1):
        return wert
    if isinstance(wert, str):
        text = wert.strip().lower()
        if text in WAHR:
            return 1
        if text in FALSCH:
            return 0
    raise ValueError(f"Wahrheitswert erwartet (true/false), erhalten: {wert!r}")


def coerce(feld: Field, wert: Any) -> Any:
    """Wert in den Zieltyp bringen und Feldregeln pruefen."""
    if feld.kind == KIND_INT:
        zahl = _to_int(feld, wert)
        if feld.min_value is not None and zahl < feld.min_value:
            raise ValueError(f"muss >= {feld.min_value} sein (erhalten: {zahl})")
        if feld.max_value is not None and zahl > feld.max_value:
            raise ValueError(f"muss <= {feld.max_value} sein (erhalten: {zahl})")
        return zahl

    if feld.kind == KIND_BOOL:
        return _to_bool(wert)

    if feld.kind == KIND_STR:
        if not isinstance(wert, str):
            raise ValueError(f"Text erwartet, Typ {type(wert).__name__} erhalten")
        if feld.min_length is not None and len(wert.strip()) < feld.min_length:
            raise ValueError(f"darf nicht leer sein (mindestens {feld.min_length} Zeichen)")
        if feld.max_length is not None and len(wert) > feld.max_length:
            raise ValueError(f"hoechstens {feld.max_length} Zeichen (erhalten: {len(wert)})")
        if feld.choices is not None and wert not in feld.choices:
            raise ValueError(f"erlaubt: {', '.join(feld.choices)} (erhalten: {wert!r})")
        return wert

    raise ValueError(f"unbekannter Feldtyp {feld.kind!r}")


def validate_payload(
    res: Resource, payload: Any, *, partial: bool
) -> dict[str, Any]:
    """Nutzlast pruefen und auf schreibbare Felder reduzieren.

    partial=False: Anlegen - Pflichtfelder muessen vorhanden sein.
    partial=True:  Aendern - nur uebergebene Felder werden geschrieben.
    """
    if not isinstance(payload, Mapping):
        raise ValidationError({"_": "JSON-Objekt erwartet"})

    schreibbar = {f.name: f for f in res.writable_fields}
    unerwartet = sorted(set(payload) - set(schreibbar))
    if unerwartet:
        raise ValidationError(
            {n: "unbekanntes oder nicht schreibbares Feld" for n in unerwartet}
        )

    fehler: dict[str, str] = {}
    sauber: dict[str, Any] = {}
    for name, feld in schreibbar.items():
        if name not in payload:
            if not partial and feld.required:
                fehler[name] = "Pflichtfeld fehlt"
            continue
        wert = payload[name]
        if wert is None:
            if not feld.nullable:
                fehler[name] = "darf nicht NULL sein"
            else:
                sauber[name] = None
            continue
        try:
            sauber[name] = coerce(feld, wert)
        except ValueError as exc:
            fehler[name] = str(exc)

    if fehler:
        raise ValidationError(fehler)
    if partial and not sauber:
        raise ValidationError({"_": "keine aenderbaren Felder uebergeben"})
    return sauber
