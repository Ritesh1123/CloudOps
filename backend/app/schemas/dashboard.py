from datetime import datetime
from pydantic import BaseModel


class DashboardSummary(BaseModel):
    total_services: int
    healthy_services: int
    unhealthy_services: int
    inactive_services: int
    total_incidents: int
    open_incidents: int
    critical_incidents: int
    average_latency_ms: float


class RecentHealthCheck(BaseModel):
    service_id: int
    service_name: str
    status: str
    latency_ms: float | None
    checked_at: datetime


class ServiceStatusItem(BaseModel):
    id: int
    name: str
    environment: str
    current_status: str
    last_checked_at: datetime | None