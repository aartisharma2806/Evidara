from datetime import datetime, timezone

from app.core.config import Settings
from app.schemas.system import HealthResponse, ServiceInfoResponse


def build_health_response(settings: Settings) -> HealthResponse:
    return HealthResponse(
        service="evidara-nlp-service",
        status="up",
        timestamp=datetime.now(timezone.utc),
        environment=settings.nlp_environment,
        version=settings.nlp_service_version,
    )


def build_info_response(settings: Settings) -> ServiceInfoResponse:
    return ServiceInfoResponse(
        name=settings.nlp_service_name,
        version=settings.nlp_service_version,
        description=settings.nlp_service_description,
        environment=settings.nlp_environment,
        phase="Phase 1 Foundation",
        prepared_capabilities=[
            "health-check",
            "service-metadata",
            "pymupdf-dependency-prepared",
        ],
    )
