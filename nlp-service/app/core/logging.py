import logging


def configure_logging(log_level: str) -> None:
    """Configure consistent structured logging for the FastAPI service."""
    numeric_level = getattr(logging, log_level.upper(), logging.INFO)
    logging.basicConfig(
        level=numeric_level,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        force=True,
    )
