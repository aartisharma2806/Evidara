from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Environment-driven settings for the Evidara Python NLP service."""

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    nlp_service_name: str = Field(default="Evidara NLP Service")
    nlp_service_version: str = Field(default="0.1.0")
    nlp_service_description: str = Field(
        default="Specialized document processing and scientific NLP foundation for Evidara"
    )
    nlp_host: str = Field(default="0.0.0.0")
    nlp_port: int = Field(default=8001, ge=1, le=65535)
    nlp_environment: str = Field(default="development")
    nlp_log_level: str = Field(default="INFO")
    nlp_cors_origins: str = Field(default="http://localhost:5173")

    @property
    def cors_origins_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.nlp_cors_origins.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
