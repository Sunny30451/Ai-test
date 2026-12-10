"""Verbindungsschicht: SQLite-Verbindung, Schema-Init, Transaktionen.

Nur Standardbibliothek. Dialekt: SQLite. Fuer PostgreSQL/MySQL wird im
Wesentlichen der Platzhalter-Stil (? -> %s) und der Typ BOOLEAN getauscht;
die Repository-Schicht bleibt unveraendert.
"""

from __future__ import annotations

import sqlite3
import threading
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator, Sequence

SCHEMA_PATH = Path(__file__).with_name("schema.sql")
SEED_PATH = Path(__file__).with_name("seed.sql")


class Database:
    """Duenne Huelle um sqlite3 mit expliziten Transaktionen.

    isolation_level=None schaltet das implizite Transaktionsverhalten von
    sqlite3 ab; BEGIN/COMMIT/ROLLBACK setzt diese Klasse selbst, damit
    Schreibvorgaenge je Anwendungsfall gebuendelt werden.

    Die Verbindung ist threadfaehig konfiguriert und wird durch ein
    RLock serialisiert: Das reicht fuer eine Entwicklungsschnittstelle.
    Fuer Lastbetrieb gehoert hier ein Verbindungspool hin (eine Verbindung
    je Thread oder Worker).
    """

    def __init__(self, path: str | Path = ":memory:", *, echo: bool = False) -> None:
        self.path = str(path)
        self.echo = echo
        self._depth = 0
        self._lock = threading.RLock()
        self._conn = sqlite3.connect(self.path, isolation_level=None, check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._conn.execute("PRAGMA foreign_keys = ON")    # in SQLite sonst wirkungslos
        self._conn.execute("PRAGMA busy_timeout = 5000")  # 5 s auf Sperren warten

    # ------------------------------------------------------------ Schema
    def init_schema(self) -> None:
        with self._lock:
            self._conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))

    def load_seed(self) -> None:
        with self._lock:
            self._conn.executescript(SEED_PATH.read_text(encoding="utf-8"))

    # ------------------------------------------------------ Transaktionen
    @contextmanager
    def transaction(self) -> Iterator["Database"]:
        """Atomarer Block; verschachtelte Aufrufe nutzen SAVEPOINTs."""
        with self._lock:
            level = self._depth
            self._depth += 1
            if level == 0:
                self._conn.execute("BEGIN IMMEDIATE")
            else:
                self._conn.execute(f"SAVEPOINT sp{level}")
            try:
                yield self
            except BaseException:
                self._depth -= 1
                if level == 0:
                    self._conn.execute("ROLLBACK")
                else:
                    self._conn.execute(f"ROLLBACK TO sp{level}")
                    self._conn.execute(f"RELEASE sp{level}")
                raise
            else:
                self._depth -= 1
                if level == 0:
                    self._conn.execute("COMMIT")
                else:
                    self._conn.execute(f"RELEASE sp{level}")

    # ------------------------------------------------------------ Zugriff
    def execute(self, sql: str, params: Sequence[Any] = ()) -> sqlite3.Cursor:
        """Immer parametrisiert aufrufen; keine Stringverkettung von Werten."""
        if self.echo:
            print(f"[sql] {sql}  params={tuple(params)!r}")
        with self._lock:
            return self._conn.execute(sql, tuple(params))

    def query_all(self, sql: str, params: Sequence[Any] = ()) -> list[dict[str, Any]]:
        with self._lock:
            return [dict(row) for row in self._conn.execute(sql, tuple(params)).fetchall()]

    def query_one(self, sql: str, params: Sequence[Any] = ()) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute(sql, tuple(params)).fetchone()
        return dict(row) if row is not None else None

    def query_value(self, sql: str, params: Sequence[Any] = ()) -> Any:
        with self._lock:
            row = self._conn.execute(sql, tuple(params)).fetchone()
        return None if row is None else row[0]

    def close(self) -> None:
        with self._lock:
            self._conn.close()

    def __enter__(self) -> "Database":
        return self

    def __exit__(self, *exc: object) -> None:
        self.close()
