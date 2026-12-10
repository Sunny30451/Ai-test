"""CRUD-Repository: Create, Read, Update, Delete je Ressource.

Regeln dieser Schicht:
* Jeder Wert geht als Parameter in die Abfrage (?), nie per Stringverkettung.
* Jeder Bezeichner (Tabelle, Spalte, Sortierung) stammt aus der Registry,
  nie aus der Eingabe -> keine Injection ueber Spaltennamen.
* Integritaetsverletzungen der Datenbank werden in sprechende Fehler uebersetzt.
* Mehrzeilige Schreibvorgaenge laufen in einer Transaktion (siehe service.py).
"""

from __future__ import annotations

import sqlite3
from typing import Any, Iterable, Mapping, Sequence

from .database import Database
from .resources import REGISTRY, Field, Resource, resource
from .validation import ValidationError, validate_payload

MAX_LIMIT = 500
DEFAULT_LIMIT = 50

FILTER_OPS: dict[str, str] = {
    "": "=",
    "eq": "=",
    "ne": "<>",
    "lt": "<",
    "lte": "<=",
    "gt": ">",
    "gte": ">=",
    "like": "LIKE",
}


class NotFound(LookupError):
    """Kein Datensatz zum angegebenen Schluessel."""


class Conflict(Exception):
    """Verletzte Integritaetsbedingung (UNIQUE, FOREIGN KEY, CHECK, NOT NULL)."""

    def __init__(self, meldung: str, *, felder: Iterable[str] = ()) -> None:
        self.felder = list(felder)
        super().__init__(meldung)


def _q(bezeichner: str) -> str:
    """Bezeichner quoten (Namen stammen aus der Registry, nicht aus Eingaben)."""
    return '"' + bezeichner.replace('"', '""') + '"'


def _integrity_fehler(exc: sqlite3.IntegrityError) -> Conflict:
    text = str(exc)
    if "UNIQUE constraint failed" in text:
        felder = [t.strip() for t in text.split(":", 1)[1].split(",")]
        return Conflict(f"Wert bereits vergeben (eindeutig: {', '.join(felder)})", felder=felder)
    if "FOREIGN KEY constraint failed" in text:
        return Conflict("Verweis auf einen nicht vorhandenen Datensatz (Fremdschluessel)")
    if "CHECK constraint failed" in text:
        return Conflict(f"Pruefbedingung verletzt: {text.split(':', 1)[-1].strip()}")
    if "NOT NULL constraint failed" in text:
        felder = [text.split(":", 1)[1].strip()]
        return Conflict(f"Pflichtfeld ohne Wert: {felder[0]}", felder=felder)
    return Conflict(text)


class Repository:
    def __init__(self, db: Database, res: Resource) -> None:
        self.db = db
        self.res = res

    @classmethod
    def for_name(cls, db: Database, name: str) -> "Repository":
        return cls(db, resource(name))

    # ----------------------------------------------------------- intern
    def _pk_where(self) -> str:
        return " AND ".join(f"{_q(c)} = ?" for c in self.res.pk)

    def _select_list(self) -> str:
        spalten = [_q(c) for c in self.res.columns]
        spalten += [f"{ausdruck} AS {_q(alias)}" for alias, ausdruck in self.res.extra_select.items()]
        return ", ".join(spalten)

    def _norm_pk(self, pk: Any) -> tuple[Any, ...]:
        if isinstance(pk, (str, int)) and len(self.res.pk) == 1:
            werte: list[Any] = [pk]
        elif isinstance(pk, Sequence):
            werte = list(pk)
        else:
            werte = [pk]
        if len(werte) != len(self.res.pk):
            raise ValidationError(
                {"_": f"Primaerschluessel benoetigt {len(self.res.pk)} Teil(e): {', '.join(self.res.pk)}"}
            )
        sauber: list[Any] = []
        for name, wert in zip(self.res.pk, werte):
            feld = self.res.field(name)
            if feld.kind == "int":
                try:
                    werte_int = int(str(wert).strip(), 10)
                except (TypeError, ValueError):
                    raise ValidationError(
                        {name: f"ganzzahliger Schluessel erwartet, erhalten: {wert!r}"}
                    ) from None
                sauber.append(werte_int)
            else:
                sauber.append(wert)
        return tuple(sauber)

    # --------------------------------------------------------- Create
    def create(self, payload: Any) -> dict[str, Any]:
        sauber = validate_payload(self.res, payload, partial=False)
        spalten = list(sauber)
        if spalten:
            sql = (
                f"INSERT INTO {_q(self.res.table)} ({', '.join(_q(c) for c in spalten)}) "
                f"VALUES ({', '.join('?' for _ in spalten)})"
            )
            params: list[Any] = [sauber[c] for c in spalten]
        else:
            sql = f"INSERT INTO {_q(self.res.table)} DEFAULT VALUES"
            params = []
        try:
            with self.db.transaction():
                cursor = self.db.execute(sql, params)
                neu_id = cursor.lastrowid
        except sqlite3.IntegrityError as exc:
            raise _integrity_fehler(exc) from exc
        pk = tuple(neu_id if self.res.field(c).readonly else sauber[c] for c in self.res.pk)
        return self.get(pk)

    # ------------------------------------------------------------ Read
    def get(self, pk: Any) -> dict[str, Any]:
        schluessel = self._norm_pk(pk)
        sql = (
            f"SELECT {self._select_list()} FROM {_q(self.res.table)} "
            f"WHERE {self._pk_where()}"
        )
        zeile = self.db.query_one(sql, schluessel)
        if zeile is None:
            raise NotFound(f"{self.res.name} {', '.join(map(str, schluessel))} nicht gefunden")
        return zeile

    def exists(self, pk: Any) -> bool:
        schluessel = self._norm_pk(pk)
        sql = f"SELECT 1 FROM {_q(self.res.table)} WHERE {self._pk_where()} LIMIT 1"
        return self.db.query_value(sql, schluessel) is not None

    def _filter_sql(self, filters: Mapping[str, Any] | None) -> tuple[str, list[Any]]:
        if not filters:
            return "", []
        bedingungen: list[str] = []
        params: list[Any] = []
        fehler: dict[str, str] = {}
        for schluessel, wert in filters.items():
            name, _, op_name = schluessel.partition("__")
            if name not in self.res.filterable:
                fehler[schluessel] = "unbekanntes Filterfeld"
                continue
            if op_name not in FILTER_OPS:
                erlaubt = ", ".join(sorted(o for o in FILTER_OPS if o))
                fehler[schluessel] = f"unbekannter Operator (erlaubt: {erlaubt})"
                continue
            feld: Field = self.res.field(name)
            if op_name == "like":
                bedingungen.append(f"{_q(name)} LIKE ?")
                params.append(str(wert))
                continue
            if wert is None:
                bedingungen.append(f"{_q(name)} {FILTER_OPS[op_name]} ?")
                params.append(None)
                continue
            if feld.kind == "int":
                try:
                    params.append(int(str(wert).strip(), 10))
                except (TypeError, ValueError):
                    fehler[schluessel] = "ganzzahliger Filterwert erwartet"
                    continue
            else:
                params.append(wert)
            bedingungen.append(f"{_q(name)} {FILTER_OPS[op_name]} ?")
        if fehler:
            raise ValidationError(fehler)
        return " WHERE " + " AND ".join(bedingungen), params

    def _order_sql(self, order: str | Sequence[str] | None) -> str:
        if not order:
            eintraege = list(self.res.default_order) or list(self.res.pk)
        elif isinstance(order, str):
            eintraege = [t.strip() for t in order.split(",") if t.strip()]
        else:
            eintraege = list(order)
        teile: list[str] = []
        fehler: list[str] = []
        for eintrag in eintraege:
            richtung = "DESC" if eintrag.startswith("-") else "ASC"
            name = eintrag.lstrip("-+")
            if name not in self.res.sortable:
                fehler.append(name)
                continue
            teile.append(f"{_q(name)} {richtung}")
        if fehler:
            raise ValidationError({"sortierung": f"nicht sortierbar: {', '.join(fehler)}"})
        return " ORDER BY " + ", ".join(teile)

    @staticmethod
    def _paging(limit: Any, offset: Any) -> tuple[int, int]:
        fehler: dict[str, str] = {}
        try:
            limit_i = DEFAULT_LIMIT if limit in (None, "") else int(limit)
        except (TypeError, ValueError):
            limit_i, fehler["limit"] = DEFAULT_LIMIT, "Ganzzahl erwartet"
        try:
            offset_i = 0 if offset in (None, "") else int(offset)
        except (TypeError, ValueError):
            offset_i, fehler["offset"] = 0, "Ganzzahl erwartet"
        if not fehler and limit_i < 1:
            fehler["limit"] = "muss >= 1 sein"
        if not fehler and offset_i < 0:
            fehler["offset"] = "muss >= 0 sein"
        if fehler:
            raise ValidationError(fehler)
        return min(limit_i, MAX_LIMIT), offset_i

    def list(
        self,
        filters: Mapping[str, Any] | None = None,
        *,
        limit: Any = None,
        offset: Any = None,
        order: str | Sequence[str] | None = None,
    ) -> list[dict[str, Any]]:
        where, params = self._filter_sql(filters)
        limit_i, offset_i = self._paging(limit, offset)
        sql = (
            f"SELECT {self._select_list()} FROM {_q(self.res.table)}{where}"
            f"{self._order_sql(order)} LIMIT ? OFFSET ?"
        )
        return self.db.query_all(sql, [*params, limit_i, offset_i])

    def count(self, filters: Mapping[str, Any] | None = None) -> int:
        where, params = self._filter_sql(filters)
        sql = f"SELECT COUNT(*) FROM {_q(self.res.table)}{where}"
        return int(self.db.query_value(sql, params) or 0)

    # --------------------------------------------------------- Update
    def update(self, pk: Any, payload: Any) -> dict[str, Any]:
        schluessel = self._norm_pk(pk)
        sauber = validate_payload(self.res, payload, partial=True)
        if not self.exists(schluessel):
            raise NotFound(f"{self.res.name} {', '.join(map(str, schluessel))} nicht gefunden")
        spalten = list(sauber)
        sql = (
            f"UPDATE {_q(self.res.table)} SET "
            f"{', '.join(f'{_q(c)} = ?' for c in spalten)} WHERE {self._pk_where()}"
        )
        try:
            with self.db.transaction():
                self.db.execute(sql, [*[sauber[c] for c in spalten], *schluessel])
        except sqlite3.IntegrityError as exc:
            raise _integrity_fehler(exc) from exc
        return self.get(schluessel)

    # --------------------------------------------------------- Delete
    def delete(self, pk: Any) -> None:
        schluessel = self._norm_pk(pk)
        if not self.exists(schluessel):
            raise NotFound(f"{self.res.name} {', '.join(map(str, schluessel))} nicht gefunden")
        sql = f"DELETE FROM {_q(self.res.table)} WHERE {self._pk_where()}"
        try:
            with self.db.transaction():
                self.db.execute(sql, schluessel)
        except sqlite3.IntegrityError as exc:
            raise _integrity_fehler(exc) from exc


def repository(db: Database, name: str) -> Repository:
    return Repository(db, resource(name))


def resourcen(db: Database) -> dict[str, Repository]:
    """Alle Repositories zu einer Verbindung - fuer CLI und API."""
    return {name: Repository(db, res) for name, res in REGISTRY.items()}
