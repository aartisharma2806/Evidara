from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.schemas.system import HealthResponse, ServiceInfoResponse
from app.services.status_service import build_health_response, build_info_response

router = APIRouter(tags=["System"])


@router.get("/health", response_model=HealthResponse)
def get_health(settings: Settings = Depends(get_settings)) -> HealthResponse:
    """Returns operational health metadata for the Python NLP service."""
    return build_health_response(settings)


@router.get("/info", response_model=ServiceInfoResponse)
@router.get("/api/v1/info", response_model=ServiceInfoResponse)
def get_info(settings: Settings = Depends(get_settings)) -> ServiceInfoResponse:
    """Returns service identity, version, and Phase 1 readiness details."""
    return build_info_response(settings)
