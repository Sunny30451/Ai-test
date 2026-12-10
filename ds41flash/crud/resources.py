"""Feld- und Ressourcenbeschreibung - Anpassungspunkt 2 von 2.

Alles, was das Interface ueber die Tabellen wissen muss, steht hier:
Spalten, Typen, Pflichtfelder, Grenzwerte, Primaerschluessel, Sortierung und
berechnete Zusatzspalten. Die CRUD-Schicht liest ausschliesslich aus dieser
Registry. Dadurch sind Spaltennamen niemals aus Benutzereingaben ableitbar
(Schutz vor SQL-Injection ueber Bezeichner).
"""

from __future__ import annotations

from dataclasses import dataclass, field as dc_field
from typing import Any

KIND_INT = "int"
KIND_STR = "str"
KIND_BOOL = "bool"


@dataclass(frozen=True)
class Field:
    name: str
    kind: str = KIND_STR
    required: bool = False       # muss beim Anlegen mitgegeben werden
    nullable: bool = False       # darf NULL sein
    readonly: bool = False       # nicht schreibbar (Auto-PK, Zeitstempel)
    min_value: int | None = None
    max_value: int | None = None
    min_length: int | None = None
    max_length: int | None = None
    choices: tuple[str, ...] | None = None


@dataclass(frozen=True)
class Resource:
    name: str                                   # Pfadsegment in API/CLI
    table: str                                  # Tabellenname
    fields: tuple[Field, ...]
    pk: tuple[str, ...]
    default_order: tuple[str, ...] = ()          # z. B. ("-bestellt_am",)
    extra_select: dict[str, str] = dc_field(default_factory=dict)  # berechnete Spalten
    beschreibung: str = ""

    # -------------------------------------------------------- Ableitungen
    @property
    def columns(self) -> tuple[str, ...]:
        return tuple(f.name for f in self.fields)

    @property
    def filterable(self) -> tuple[str, ...]:
        return self.columns

    @property
    def sortable(self) -> tuple[str, ...]:
        return self.columns

    @property
    def writable_fields(self) -> tuple[Field, ...]:
        return tuple(f for f in self.fields if not f.readonly)

    def field(self, name: str) -> Field:
        for f in self.fields:
            if f.name == name:
                return f
        raise KeyError(name)


KUNDE = Resource(
    name="kunde",
    table="kunde",
    beschreibung="Kundenstammdaten",
    fields=(
        Field("kunde_id", KIND_INT, readonly=True),
        Field("email", KIND_STR, required=True, max_length=254),
        Field("name", KIND_STR, required=True, min_length=1, max_length=120),
        Field("land", KIND_STR, max_length=2, min_length=2),
        Field("aktiv", KIND_BOOL),
        Field("angelegt_am", KIND_STR, readonly=True),
    ),
    pk=("kunde_id",),
    default_order=("name",),
)

PRODUKT = Resource(
    name="produkt",
    table="produkt",
    beschreibung="Produktkatalog",
    fields=(
        Field("produkt_id", KIND_INT, readonly=True),
        Field("sku", KIND_STR, required=True, max_length=32),
        Field("bezeichnung", KIND_STR, required=True, min_length=1, max_length=200),
        Field("preis_cent", KIND_INT, required=True, min_value=0),
        Field("bestand", KIND_INT, min_value=0),
    ),
    pk=("produkt_id",),
    default_order=("sku",),
)

BESTELLUNG = Resource(
    name="bestellung",
    table="bestellung",
    beschreibung="Bestellkopf",
    fields=(
        Field("bestellung_id", KIND_INT, readonly=True),
        Field("kunde_id", KIND_INT, required=True, min_value=1),
        Field("status", KIND_STR, choices=("offen", "bezahlt", "versandt", "storniert")),
        Field("bestellt_am", KIND_STR, readonly=True),
    ),
    pk=("bestellung_id",),
    default_order=("-bestellt_am",),
    extra_select={
        # Korrelierte Unterabfrage statt Join: kein Fan-out, Summe bleibt korrekt.
        "summe_cent": (
            "(SELECT COALESCE(SUM(p.menge * p.einzelpreis_cent), 0) "
            "FROM bestellposition AS p WHERE p.bestellung_id = bestellung.bestellung_id)"
        ),
        "positionen": (
            "(SELECT COUNT(*) FROM bestellposition AS p "
            "WHERE p.bestellung_id = bestellung.bestellung_id)"
        ),
    },
)

BESTELLPOSITION = Resource(
    name="bestellposition",
    table="bestellposition",
    beschreibung="Positionen je Bestellung (n:m mit Beziehungsattributen)",
    fields=(
        Field("bestellung_id", KIND_INT, required=True, min_value=1),
        Field("produkt_id", KIND_INT, required=True, min_value=1),
        Field("menge", KIND_INT, required=True, min_value=1),
        Field("einzelpreis_cent", KIND_INT, required=True, min_value=0),
    ),
    pk=("bestellung_id", "produkt_id"),
    default_order=("bestellung_id", "produkt_id"),
)

REGISTRY: dict[str, Resource] = {r.name: r for r in (KUNDE, PRODUKT, BESTELLUNG, BESTELLPOSITION)}


def resource(name: str) -> Resource:
    try:
        return REGISTRY[name]
    except KeyError:
        raise KeyError(
            f"unbekannte Ressource {name!r}; verfuegbar: {', '.join(sorted(REGISTRY))}"
        ) from None


def describe() -> list[dict[str, Any]]:
    """Selbstbeschreibung des Interface (GET /api)."""
    out = []
    for r in REGISTRY.values():
        out.append(
            {
                "ressource": r.name,
                "tabelle": r.table,
                "beschreibung": r.beschreibung,
                "primaerschluessel": list(r.pk),
                "felder": [
                    {
                        "name": f.name,
                        "typ": f.kind,
                        "pflichtfeld": f.required,
                        "null_erlaubt": f.nullable,
                        "schreibbar": not f.readonly,
                        "wertebereich": {
                            k: v
                            for k, v in (
                                ("min", f.min_value),
                                ("max", f.max_value),
                                ("min_laenge", f.min_length),
                                ("max_laenge", f.max_length),
                                ("erlaubte_werte", list(f.choices) if f.choices else None),
                            )
                            if v is not None
                        },
                    }
                    for f in r.fields
                ],
                "berechnete_spalten": sorted(r.extra_select),
                "standard_sortierung": list(r.default_order),
            }
        )
    return out
