from datetime import datetime, timezone
import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.schemas.system import ErrorResponse

logger = logging.getLogger(__name__)


class NlpServiceError(Exception):
    """Base application exception for the Evidara NLP service."""

    def __init__(self, code: str, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


def _error_response(
    code: str, message: str, path: str, status_code: int
) -> JSONResponse:
    payload = ErrorResponse(
        code=code,
        message=message,
        path=path,
        timestamp=datetime.now(timezone.utc),
    )
    return JSONResponse(status_code=status_code, content=payload.model_dump(mode="json"))


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(NlpServiceError)
    async def handle_service_error(
        request: Request, exc: NlpServiceError
    ) -> JSONResponse:
        logger.warning("NLP service error on %s: %s", request.url.path, exc.message)
        return _error_response(exc.code, exc.message, request.url.path, exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        logger.warning("Request validation error on %s: %s", request.url.path, exc.errors())
        return _error_response(
            "VALIDATION_ERROR",
            "Request validation failed",
            request.url.path,
            status.HTTP_422_UNPROCESSABLE_CONTENT,
        )

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_exception(
        request: Request, exc: StarletteHTTPException
    ) -> JSONResponse:
        return _error_response(
            f"HTTP_{exc.status_code}",
            str(exc.detail),
            request.url.path,
            exc.status_code,
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(
        request: Request, exc: Exception
    ) -> JSONResponse:
        logger.exception("Unhandled error on %s", request.url.path, exc_info=exc)
        return _error_response(
            "INTERNAL_SERVER_ERROR",
            "An unexpected internal error occurred",
            request.url.path,
            status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
