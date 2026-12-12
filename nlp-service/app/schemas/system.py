from datetime import datetime
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    service: str = Field(..., description="Service identifier")
    status: str = Field(..., description="Operational health status")
    timestamp: datetime = Field(..., description="UTC timestamp of the check")
    environment: str = Field(..., description="Active runtime environment")
    version: str = Field(..., description="Service semantic version")


class ServiceInfoResponse(BaseModel):
    name: str
    version: str
    description: str
    environment: str
    phase: str
    prepared_capabilities: list[str]


class ErrorResponse(BaseModel):
    code: str
    message: str
    path: str
    timestamp: datetime
