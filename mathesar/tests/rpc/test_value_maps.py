"""
This file tests the value_maps RPC functions.

Fixtures:
    rf(pytest-django): Provides mocked `Request` objects.
    monkeypatch(pytest): Lets you monkeypatch an object for testing.
"""
from mathesar.models.base import Database, Server, ValueMap
from mathesar.models.users import User
from mathesar.rpc import value_maps


ENTRIES = [{"value": "00000000-0000-0000-0000-000000000000", "label": "System"}]


def _db_model(database_id):
    server_model = Server(id=2, host='example.com', port=5432)
    return Database(id=database_id, name='mymathesardb', server=server_model)


def test_value_maps_list(rf, monkeypatch):
    request = rf.post('/api/rpc/v0', data={})
    request.user = User(username='alice', password='pass1234', is_superuser=True)
    database_id = 2

    def mock_list_value_maps(_database_id):
        return [
            ValueMap(
                id=1, database=_db_model(_database_id),
                column_name='tenant_id', entries=ENTRIES,
            ),
        ]

    monkeypatch.setattr(value_maps, "list_value_maps", mock_list_value_maps)

    expect = [
        value_maps.ValueMapInfo(
            id=1, database_id=database_id, column_name='tenant_id', entries=ENTRIES,
        ),
    ]
    actual = value_maps.list_(database_id=database_id, request=request)
    assert actual == expect


def test_value_maps_add(rf, monkeypatch):
    request = rf.post('/api/rpc/v0', data={})
    request.user = User(username='alice', password='pass1234', is_superuser=True)
    database_id = 2

    def mock_add_value_map(_database_id, _column_name, _entries):
        return ValueMap(
            id=5, database=_db_model(_database_id),
            column_name=_column_name, entries=_entries,
        )

    monkeypatch.setattr(value_maps, "add_value_map", mock_add_value_map)

    actual = value_maps.add(
        database_id=database_id, column_name='tenant_id',
        entries=ENTRIES, request=request,
    )
    assert actual == value_maps.ValueMapInfo(
        id=5, database_id=database_id, column_name='tenant_id', entries=ENTRIES,
    )
