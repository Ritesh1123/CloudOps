
from pydantic import BaseModel


class ServiceAnalyticsResponse(BaseModel):
    service_id: int
    service_name: str

    total_checks: int
    successful_checks: int
    failed_checks: int

    uptime_percentage: float
    downtime_percentage: float

    average_latency_ms: float

    total_incidents: int
    resolved_incidents: int


class AllServicesAnalyticsResponse(BaseModel):
    total_services: int
    total_checks: int
    successful_checks: int
    failed_checks: int

    uptime_percentage: float
    downtime_percentage: float

    average_latency_ms: float

    total_incidents: int
    resolved_incidents: int
