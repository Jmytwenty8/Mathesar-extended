"""
Classes and functions exposed to the RPC endpoint for managing value maps.

A value map is an application-owned dictionary that maps stored column values to
human-readable labels. It is scoped to a column name within a database, so it
applies to every column of that name across the database's schemas and tables.
The mapping lives only in Mathesar's internal database.
"""
from typing import Optional, TypedDict

from mathesar.rpc.decorators import mathesar_rpc_method
from mathesar.utils.value_maps import (
    add_value_map,
    delete_value_map,
    list_value_maps,
    patch_value_map,
)


class ValueMapEntry(TypedDict):
    """
    A single value→label mapping entry.

    Attributes:
        value: The underlying value stored in the column.
        label: The human-readable label displayed for that value.
    """
    value: str
    label: str


class ValueMapInfo(TypedDict):
    """
    Information about a value map.

    Attributes:
        id: The Django id of the value map.
        database_id: The Django id of the database the map belongs to.
        column_name: The column name this map applies to across the database.
        entries: The list of value→label entries.
    """
    id: int
    database_id: int
    column_name: str
    entries: list[ValueMapEntry]

    @classmethod
    def from_model(cls, model):
        return cls(
            id=model.id,
            database_id=model.database_id,
            column_name=model.column_name,
            entries=model.entries,
        )


@mathesar_rpc_method(name="value_maps.list", auth="login")
def list_(*, database_id: int, **kwargs) -> list[ValueMapInfo]:
    """
    List value maps for a database. Exposed as `list`.

    Args:
        database_id: The Django id of the database.

    Returns:
        A list of value map objects.
    """
    return [
        ValueMapInfo.from_model(model) for model in list_value_maps(database_id)
    ]


@mathesar_rpc_method(name="value_maps.add", auth="login")
def add(
    *,
    database_id: int,
    column_name: str,
    entries: list[ValueMapEntry],
    **kwargs
) -> ValueMapInfo:
    """
    Add a value map for a column name in a database. Exposed as `add`.

    Args:
        database_id: The Django id of the database.
        column_name: The column name this map applies to.
        entries: The list of value→label entries.

    Returns:
        The created value map.
    """
    return ValueMapInfo.from_model(
        add_value_map(database_id, column_name, entries)
    )


@mathesar_rpc_method(name="value_maps.patch", auth="login")
def patch(
    *,
    value_map_id: int,
    database_id: int,
    column_name: Optional[str] = None,
    entries: Optional[list[ValueMapEntry]] = None,
    **kwargs
) -> ValueMapInfo:
    """
    Modify an existing value map. Exposed as `patch`.

    Args:
        value_map_id: The Django id of the value map to modify.
        database_id: The Django id of the database (used for authorization).
        column_name: If given, the new column name for the map.
        entries: If given, the new list of value→label entries.

    Returns:
        The updated value map.
    """
    return ValueMapInfo.from_model(
        patch_value_map(value_map_id, database_id, column_name, entries)
    )


@mathesar_rpc_method(name="value_maps.delete", auth="login")
def delete(*, value_map_id: int, database_id: int, **kwargs) -> None:
    """
    Delete a value map. Exposed as `delete`.

    Args:
        value_map_id: The Django id of the value map to delete.
        database_id: The Django id of the database (used for authorization).
    """
    delete_value_map(value_map_id, database_id)
