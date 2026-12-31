import pytest
from fastapi.testclient import TestClient
from main import app, INTERNAL_API_KEY

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_load_and_profile_csv_unauthorized():
    response = client.post("/api/v1/python/load-and-profile", files={"file": ("test.csv", b"id,name\n1,Alice")})
    assert response.status_code == 403

def test_load_and_profile_csv_authorized():
    csv_content = b"id,name,email,phone\n1,Alice Smith,alice@example.com,555-0101\n2,Bob Jones,bob@example.com,555-0202\n1,Alice Smith,alice@example.com,555-0101"
    headers = {"x-internal-api-key": INTERNAL_API_KEY}
    response = client.post(
        "/api/v1/python/load-and-profile",
        files={"file": ("test.csv", csv_content)},
        headers=headers
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["rowCount"] == 3
    assert data["columnCount"] == 4
    assert data["duplicateCount"] == 1
    assert "qualityScore" in data
    assert len(data["preview"]) == 3
