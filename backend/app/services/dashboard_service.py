from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.service import Service
from app.models.incident import Incident, IncidentStatus, IncidentSeverity
from app.models.health_check import HealthCheck
from app.schemas.dashboard import (
    DashboardSummary,
    RecentHealthCheck,
    ServiceStatusItem,
)


def get_dashboard_summary(db: Session):

    total_services = db.scalar(
        select(func.count(Service.id))
    ) or 0

    healthy_services = db.scalar(
        select(func.count(Service.id)).where(
            Service.current_status == "UP",
            Service.is_active.is_(True)
        )
    ) or 0

    unhealthy_services = db.scalar(
        select(func.count(Service.id)).where(
            Service.current_status == "DOWN",
            Service.is_active.is_(True)
        )
    ) or 0

    inactive_services = db.scalar(
        select(func.count(Service.id)).where(
            Service.is_active.is_(False)
        )
    ) or 0

    total_incidents = db.scalar(
        select(func.count(Incident.id))
    ) or 0

    open_incidents = db.scalar(
        select(func.count(Incident.id)).where(
            Incident.status != IncidentStatus.RESOLVED
        )
    ) or 0

    critical_incidents = db.scalar(
        select(func.count(Incident.id)).where(
            Incident.severity == IncidentSeverity.CRITICAL,
            Incident.status != IncidentStatus.RESOLVED
        )
    ) or 0

    average_latency = db.scalar(
        select(func.avg(HealthCheck.latency_ms))
    ) or 0

    return DashboardSummary(
        total_services=total_services,
        healthy_services=healthy_services,
        unhealthy_services=unhealthy_services,
        inactive_services=inactive_services,
        total_incidents=total_incidents,
        open_incidents=open_incidents,
        critical_incidents=critical_incidents,
        average_latency_ms=round(float(average_latency), 2)
    )


def get_recent_health_checks(db: Session, limit: int = 10):

    statement = (
        select(HealthCheck, Service.name)
        .join(Service, HealthCheck.service_id == Service.id)
        .order_by(HealthCheck.checked_at.desc())
        .limit(limit)
    )

    results = db.execute(statement).all()

    return [
        RecentHealthCheck(
            service_id=check.service_id,
            service_name=service_name,
            status=check.status.value if hasattr(check.status, "value") else str(check.status),
            latency_ms=check.latency_ms,
            checked_at=check.checked_at
        )
        for check, service_name in results
    ]


def get_service_statuses(db: Session):

    services = db.scalars(
        select(Service).order_by(Service.id.desc())
    ).all()

    return [
        ServiceStatusItem(
            id=service.id,
            name=service.name,
            environment=service.environment.value if hasattr(service.environment, "value") else str(service.environment),
            current_status=service.current_status.value if hasattr(service.current_status, "value") else str(service.current_status),
            last_checked_at=service.last_checked_at
        )
        for service in services
    ]