import os
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from fastapi import HTTPException

os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
os.environ.setdefault("SUPABASE_SERVICE_KEY", "test-service-key")
os.environ.setdefault("SUPABASE_ANON_KEY", "test-anon-key")

from app import auth as auth_module
from app import main as main_module
from app.auth import get_current_user


USER_A = "user-a"
USER_B = "user-b"
APIARY_A = "apiary-a"
APIARY_B = "apiary-b"
APIARY_DEMO = "apiary-demo"
HIVE_A = "hive-a"
HIVE_B = "hive-b"
HIVE_DEMO = "hive-demo"


class FakeQuery:
    def __init__(self, db, table):
        self.db = db
        self.table_name = table
        self.filters = []
        self.limit_count = None
        self.ordering = None
        self.insert_data = None

    def select(self, _columns):
        return self

    def eq(self, column, value):
        self.filters.append((column, "eq", value))
        return self

    def in_(self, column, values):
        self.filters.append((column, "in", values))
        return self

    def order(self, column, desc=False):
        self.ordering = (column, desc)
        return self

    def limit(self, count):
        self.limit_count = count
        return self

    def insert(self, value):
        self.insert_data = value
        return self

    def execute(self):
        rows = self.db.rows.setdefault(self.table_name, [])
        if self.insert_data is not None:
            row = dict(self.insert_data)
            row.setdefault("id", f"new-{len(rows)}")
            row.setdefault("inspected_at", "2026-12-13T00:00:00Z")
            rows.append(row)
            return SimpleNamespace(data=[row])

        result = list(rows)
        for column, operation, value in self.filters:
            if operation == "eq":
                result = [row for row in result if row.get(column) == value]
            else:
                result = [row for row in result if row.get(column) in value]
        if self.ordering:
            column, desc = self.ordering
            result.sort(key=lambda row: row.get(column) or "", reverse=desc)
        if self.limit_count is not None:
            result = result[: self.limit_count]
        return SimpleNamespace(data=result)


class FakeSupabase:
    def __init__(self):
        self.rows = {
            "apiaries": [
                {"id": APIARY_A, "user_id": USER_A, "name": "A apiary"},
                {"id": APIARY_B, "user_id": USER_B, "name": "B apiary"},
                {"id": APIARY_DEMO, "user_id": None, "name": "Demo apiary"},
            ],
            "hives": [
                {"id": HIVE_A, "apiary_id": APIARY_A, "hive_code": "A-01", "status": "active",
                 "apiaries": {"name": "A apiary", "location": "A"}, "inspections": [], "honey_batches": []},
                {"id": HIVE_B, "apiary_id": APIARY_B, "hive_code": "B-01", "status": "active",
                 "apiaries": {"name": "B apiary", "location": "B"}, "inspections": [], "honey_batches": []},
                {"id": HIVE_DEMO, "apiary_id": APIARY_DEMO, "hive_code": "D-01", "status": "active",
                 "apiaries": {"name": "Demo apiary", "location": "Demo"}, "inspections": [], "honey_batches": []},
            ],
            "inspections": [
                {"id": "inspection-a", "hive_id": HIVE_A, "hives": {"hive_code": "A-01"},
                 "inspected_at": "2026-12-10", "observations": "A private note", "status": "healthy"},
                {"id": "inspection-b", "hive_id": HIVE_B, "hives": {"hive_code": "B-01"},
                 "inspected_at": "2026-12-10", "observations": "B private note", "status": "healthy"},
                {"id": "inspection-demo", "hive_id": HIVE_DEMO, "hives": {"hive_code": "D-01"},
                 "inspected_at": "2026-12-10", "observations": "Demo note", "status": "healthy"},
            ],
            "honey_batches": [
                {"id": "batch-a-row", "batch_code": "BATCH-A", "apiary_id": APIARY_A,
                 "hive_id": HIVE_A, "hives": {"hive_code": "A-01", "apiary_id": APIARY_A},
                 "harvest_date": "2026-12-01", "quantity_kg": 3},
                {"id": "batch-b-row", "batch_code": "BATCH-B", "apiary_id": APIARY_B,
                 "hive_id": HIVE_B, "hives": {"hive_code": "B-01", "apiary_id": APIARY_B},
                 "harvest_date": "2026-12-01", "quantity_kg": 4},
                {"id": "batch-cross-row", "batch_code": "BATCH-CROSS", "apiary_id": APIARY_B,
                 "hive_id": HIVE_A, "hives": {"hive_code": "A-01", "apiary_id": APIARY_A},
                 "harvest_date": "2026-12-01", "quantity_kg": 999},
                {"id": "batch-cross-row-2", "batch_code": "BATCH-CROSS-2", "apiary_id": APIARY_A,
                 "hive_id": HIVE_B, "hives": {"hive_code": "B-01", "apiary_id": APIARY_B},
                 "harvest_date": "2026-12-01", "quantity_kg": 999},
                {"id": "batch-demo-row", "batch_code": "BATCH-DEMO", "apiary_id": None, "user_id": None,
                 "hive_id": HIVE_DEMO, "hives": {"hive_code": "D-01", "apiary_id": APIARY_DEMO},
                 "harvest_date": "2026-12-01", "quantity_kg": 5},
            ],
        }

    def table(self, table_name):
        return FakeQuery(self, table_name)


@pytest.fixture
def client(monkeypatch):
    fake_db = FakeSupabase()
    monkeypatch.setattr(main_module, "supabase", fake_db)
    main_module.VOICE_SESSIONS.clear()
    main_module.app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=USER_A)
    with TestClient(main_module.app) as test_client:
        yield test_client, fake_db
    main_module.app.dependency_overrides.clear()


def test_operational_routes_require_a_bearer_token():
    with TestClient(main_module.app) as client:
        response = client.get("/api/apiaries")
    assert response.status_code == 401


def test_cors_preflight_allows_local_vite_frontend_and_auth_headers():
    origin = "http://localhost:5173"
    with TestClient(main_module.app) as client:
        response = client.options(
            "/api/inspections",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "GET",
                "Access-Control-Request-Headers": "authorization,content-type",
            },
        )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
    assert response.headers["access-control-allow-credentials"] == "true"
    assert "GET" in response.headers["access-control-allow-methods"]
    allowed_headers = response.headers["access-control-allow-headers"].lower()
    assert "authorization" in allowed_headers
    assert "content-type" in allowed_headers


def test_invalid_or_expired_tokens_are_rejected(monkeypatch):
    class InvalidTokenError(Exception):
        pass

    class AuthStub:
        def get_user(self, _token):
            raise InvalidTokenError()

    monkeypatch.setattr(auth_module, "AuthApiError", InvalidTokenError)
    monkeypatch.setattr(auth_module, "supabase_auth", SimpleNamespace(auth=AuthStub()))
    credentials = SimpleNamespace(scheme="Bearer", credentials="expired-token")
    with pytest.raises(HTTPException) as error:
        get_current_user(credentials)
    assert error.value.status_code == 401


def test_user_a_only_reads_owned_apiaries_and_demo_nulls_are_hidden(client):
    response = client[0].get("/api/apiaries")
    assert response.status_code == 200
    assert [row["id"] for row in response.json()["apiaries"]] == [APIARY_A]
    assert "Demo apiary" not in response.text


def test_authenticated_user_creates_and_retrieves_owned_apiary(client):
    main_module.app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(
        id=USER_A, user_metadata={"full_name": "User A Beekeeper"}
    )
    response = client[0].post("/api/apiaries", json={
        "name": "  User A apiary  ",
        "location": "  Test valley  ",
    })
    assert response.status_code == 201
    created = response.json()
    assert created["name"] == "User A apiary"
    assert created["location"] == "Test valley"
    assert created["user_id"] == USER_A
    assert created["beekeeper_name"] == "User A Beekeeper"

    retrieved = client[0].get("/api/apiaries")
    assert retrieved.status_code == 200
    assert created["id"] in [row["id"] for row in retrieved.json()["apiaries"]]


@pytest.mark.parametrize(
    ("user_id", "full_name"),
    [(USER_A, "User A Name"), (USER_B, "User B Name")],
)
def test_apiary_creation_uses_each_authenticated_users_own_name(client, user_id, full_name):
    main_module.app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(
        id=user_id, user_metadata={"full_name": full_name}
    )
    response = client[0].post("/api/apiaries", json={
        "name": f"{user_id} apiary", "location": "Test valley",
    })
    assert response.status_code == 201
    assert response.json()["user_id"] == user_id
    assert response.json()["beekeeper_name"] == full_name


def test_apiary_creation_uses_safe_name_when_verified_metadata_is_missing(client):
    main_module.app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=USER_A)
    response = client[0].post("/api/apiaries", json={
        "name": "Name fallback apiary", "location": "Test valley",
    })
    assert response.status_code == 201
    assert response.json()["beekeeper_name"] == "Beekeeper"


def test_apiary_creation_rejects_forged_beekeeper_name(client):
    original_count = len(client[1].rows["apiaries"])
    response = client[0].post("/api/apiaries", json={
        "name": "Forged name apiary",
        "location": "Test valley",
        "beekeeper_name": "Forged Name",
    })
    assert response.status_code == 422
    assert len(client[1].rows["apiaries"]) == original_count


def test_apiary_creation_requires_authentication():
    with TestClient(main_module.app) as unauthenticated_client:
        response = unauthenticated_client.post("/api/apiaries", json={
            "name": "Unauthenticated apiary", "location": "Test valley",
        })
    assert response.status_code == 401


def test_forged_user_id_is_rejected_and_cannot_create_for_another_user(client):
    original_count = len(client[1].rows["apiaries"])
    response = client[0].post("/api/apiaries", json={
        "name": "Forged owner apiary",
        "location": "Test valley",
        "user_id": USER_B,
    })
    assert response.status_code == 422
    assert len(client[1].rows["apiaries"]) == original_count


def test_apiary_creation_validates_name_and_location(client):
    for payload in (
        {"name": " ", "location": "Test valley"},
        {"name": "Valid name", "location": " "},
        {"name": "x" * 121, "location": "Test valley"},
        {"name": "Valid name", "location": "x" * 201},
    ):
        response = client[0].post("/api/apiaries", json=payload)
        assert response.status_code == 422


def test_new_apiary_is_not_visible_to_another_user(client):
    created = client[0].post("/api/apiaries", json={
        "name": "A private apiary", "location": "A valley",
    })
    assert created.status_code == 201

    main_module.app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=USER_B)
    response = client[0].get("/api/apiaries")
    assert response.status_code == 200
    assert created.json()["id"] not in [row["id"] for row in response.json()["apiaries"]]


def test_user_a_cannot_access_user_b_apiary_hives(client):
    response = client[0].get(f"/api/apiaries/{APIARY_B}/hives")
    assert response.status_code == 404


def test_user_a_only_reads_owned_hives_and_inspections(client):
    hives = client[0].get("/api/hives")
    inspections = client[0].get("/api/inspections")
    assert hives.status_code == inspections.status_code == 200
    assert [row["id"] for row in hives.json()] == ["A-01"]
    assert [row["hiveId"] for row in inspections.json()] == ["A-01"]
    assert "B private note" not in inspections.text
    assert "Demo note" not in inspections.text
    assert hives.json()[0]["productionKg"] == 3


def test_user_a_cannot_create_inspection_for_another_users_hive(client):
    response = client[0].post("/api/inspections", json={
        "hive_id": "B-01", "observations": "attempted", "user_id": USER_B,
    })
    assert response.status_code == 404
    assert len(client[1].rows["inspections"]) == 3


def test_user_a_only_reads_owned_batches_and_cannot_read_user_b_batch(client):
    listed = client[0].get("/api/batches")
    foreign = client[0].get("/api/batches/BATCH-B")
    assert listed.status_code == 200
    assert [row["id"] for row in listed.json()] == ["BATCH-A"]
    assert foreign.status_code == 404
    assert "BATCH-DEMO" not in listed.text


def test_user_a_cannot_create_batch_in_another_users_apiary(client):
    batch_count = len(client[1].rows["honey_batches"])
    response = client[0].post("/api/batches", json={
        "apiary_id": APIARY_B,
        "hive_id": HIVE_B,
        "harvest_date": "2026-12-13",
        "quantity_kg": 2,
        "user_id": USER_B,
    })
    assert response.status_code == 404
    assert len(client[1].rows["honey_batches"]) == batch_count


def test_dashboard_only_aggregates_user_a_records(client):
    response = client[0].get("/api/dashboard")
    assert response.status_code == 200
    assert response.json()["activeHives"] == 1
    assert response.json()["totalInspections"] == 1
    assert "B private note" not in response.text


def test_voice_session_id_is_scoped_to_verified_user(client, monkeypatch):
    prompts = []

    def fake_ai(prompt):
        prompts.append(prompt)
        return '{"reply":"Noted","draft":null}'

    monkeypatch.setattr(main_module, "generate_ai_response", fake_ai)
    payload = {"text": "A secret conversation", "language": "en", "sessionId": "shared-client-id"}
    assert client[0].post("/api/voice/turn", json=payload).status_code == 200

    main_module.app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=USER_B)
    payload["text"] = "B conversation"
    assert client[0].post("/api/voice/turn", json=payload).status_code == 200
    assert "A secret conversation" not in prompts[1]
    assert (USER_A, "shared-client-id") in main_module.VOICE_SESSIONS
    assert (USER_B, "shared-client-id") in main_module.VOICE_SESSIONS


@pytest.mark.parametrize("method", ["patch", "put", "delete"])
def test_no_unscoped_mutation_routes_are_exposed(client, method):
    response = client[0].request(
        method.upper(), "/api/batches/BATCH-B", json={"status": "deleted"}
    )
    assert response.status_code in (404, 405)
