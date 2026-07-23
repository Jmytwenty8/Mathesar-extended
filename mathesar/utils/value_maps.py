from mathesar.models.base import Database, ValueMap


def list_value_maps(database_id):
    return ValueMap.objects.filter(database__id=database_id)


def add_value_map(database_id, column_name, entries):
    db_model = Database.objects.get(id=database_id)
    return ValueMap.objects.create(
        database=db_model, column_name=column_name, entries=entries
    )


def patch_value_map(value_map_id, database_id, column_name=None, entries=None):
    value_map = ValueMap.objects.get(id=value_map_id, database__id=database_id)
    if column_name is not None:
        value_map.column_name = column_name
    if entries is not None:
        value_map.entries = entries
    value_map.save()
    return value_map


def delete_value_map(value_map_id, database_id):
    ValueMap.objects.filter(id=value_map_id, database__id=database_id).delete()


def get_applicable_value_map_entries(column_name, metadata, entries_by_name):
    """
    Resolve the value-map entries that apply to a single column, or None.

    A name-scoped value map applies to a column when `entries_by_name` has an
    entry for the column's name and the column has not opted out via its
    `value_map_disabled` metadata flag.
    """
    entries = entries_by_name.get(column_name)
    if entries is None:
        return None
    if metadata and metadata.get("value_map_disabled"):
        return None
    return entries
