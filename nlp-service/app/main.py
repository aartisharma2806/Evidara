from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as system_router
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging
from app.utils.exceptions import register_exception_handlers


def create_app(settings_override: Settings | None = None) -> FastAPI:
    settings = settings_override or get_settings()
    configure_logging(settings.nlp_log_level)

    application = FastAPI(
        title=settings.nlp_service_name,
        version=settings.nlp_service_version,
        description=settings.nlp_service_description,
    )

    if settings_override is not None:
        application.dependency_overrides[get_settings] = lambda: settings_override

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )

    register_exception_handlers(application)
    application.include_router(system_router)
    return application


app = create_app()
