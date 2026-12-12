from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def _build_test_client() -> TestClient:
    settings = Settings(
        nlp_environment="test",
        nlp_cors_origins="http://localhost:5173",
    )
    return TestClient(create_app(settings_override=settings))


def test_health_endpoint_returns_structured_status() -> None:
    client = _build_test_client()
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body["service"] == "evidara-nlp-service"
    assert body["status"] == "up"
    assert body["environment"] == "test"
    assert body["version"] == "0.1.0"
    assert "timestamp" in body


def test_info_endpoints_return_service_metadata() -> None:
    client = _build_test_client()

    for path in ("/info", "/api/v1/info"):
        response = client.get(path)
        assert response.status_code == 200
        body = response.json()
        assert body["name"] == "Evidara NLP Service"
        assert body["version"] == "0.1.0"
        assert body["phase"] == "Phase 1 Foundation"
        assert "pymupdf-dependency-prepared" in body["prepared_capabilities"]


def test_cors_header_allows_configured_frontend_origin() -> None:
    client = _build_test_client()
    response = client.get(
        "/health",
        headers={"Origin": "http://localhost:5173"},
    )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_unknown_route_returns_structured_error_payload() -> None:
    client = _build_test_client()
    response = client.get("/does-not-exist")

    assert response.status_code == 404
    body = response.json()
    assert body["code"] == "HTTP_404"
    assert body["path"] == "/does-not-exist"
    assert "timestamp" in body
