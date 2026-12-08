
from sqlalchemy import select, func, case
from sqlalchemy.orm import Session

from app.models.service import Service, ServiceStatus
from app.models.health_check import HealthCheck
from app.models.incident import Incident, IncidentStatus


def get_service_analytics(db: Session, service_id: int):
    # 1. Find the service
    service = db.scalar(
        select(Service).where(Service.id == service_id)
    )

    if service is None:
        return None

    # 2. Calculate health-check statistics
    health_stats = db.execute(
        select(
            func.count(HealthCheck.id).label("total_checks"),

            func.sum(
                case(
                    (HealthCheck.status == ServiceStatus.UP, 1),
                    else_=0
                )
            ).label("successful_checks"),

            func.sum(
                case(
                    (HealthCheck.status == ServiceStatus.DOWN, 1),
                    else_=0
                )
            ).label("failed_checks"),

            func.avg(HealthCheck.latency_ms).label("average_latency")
        ).where(
            HealthCheck.service_id == service_id
        )
    ).one()

    total_checks = health_stats.total_checks or 0
    successful_checks = health_stats.successful_checks or 0
    failed_checks = health_stats.failed_checks or 0
    average_latency = health_stats.average_latency or 0.0

    # 3. Calculate percentages
    if total_checks > 0:
        uptime_percentage = (
            successful_checks / total_checks
        ) * 100

        downtime_percentage = (
            failed_checks / total_checks
        ) * 100
    else:
        uptime_percentage = 0.0
        downtime_percentage = 0.0

    # 4. Calculate incident statistics
    incident_stats = db.execute(
        select(
            func.count(Incident.id).label("total_incidents"),

            func.sum(
                case(
                    (Incident.status == IncidentStatus.RESOLVED, 1),
                    else_=0
                )
            ).label("resolved_incidents")
        ).where(
            Incident.service_id == service_id
        )
    ).one()

    total_incidents = incident_stats.total_incidents or 0
    resolved_incidents = incident_stats.resolved_incidents or 0

    # 5. Return analytics
    return {
        "service_id": service.id,
        "service_name": service.name,

        "total_checks": total_checks,
        "successful_checks": successful_checks,
        "failed_checks": failed_checks,

        "uptime_percentage": round(uptime_percentage, 2),
        "downtime_percentage": round(downtime_percentage, 2),

        "average_latency_ms": round(float(average_latency), 2),

        "total_incidents": total_incidents,
        "resolved_incidents": resolved_incidents
    }


def get_all_services_analytics(db: Session):
    # Fetch all services
    services = db.scalars(
        select(Service).order_by(Service.id.asc())
    ).all()

    # Calculate analytics for each service
    results = []

    for service in services:
        analytics = get_service_analytics(db, service.id)

        if analytics is not None:
            results.append(analytics)

    return results


def get_analytics_summary(db: Session):
    # Get analytics for all services
    services_analytics = get_all_services_analytics(db)

    total_services = len(services_analytics)

    total_checks = sum(
        item["total_checks"] for item in services_analytics
    )

    successful_checks = sum(
        item["successful_checks"] for item in services_analytics
    )

    failed_checks = sum(
        item["failed_checks"] for item in services_analytics
    )

    total_incidents = sum(
        item["total_incidents"] for item in services_analytics
    )

    resolved_incidents = sum(
        item["resolved_incidents"] for item in services_analytics
    )

    # Weighted uptime across all checks
    if total_checks > 0:
        uptime_percentage = (
            successful_checks / total_checks
        ) * 100

        downtime_percentage = (
            failed_checks / total_checks
        ) * 100
    else:
        uptime_percentage = 0.0
        downtime_percentage = 0.0

    # Weighted average latency across services
    latency_weighted_sum = sum(
        item["average_latency_ms"] * item["total_checks"]
        for item in services_analytics
    )

    if total_checks > 0:
        average_latency = latency_weighted_sum / total_checks
    else:
        average_latency = 0.0

    return {
        "total_services": total_services,
        "total_checks": total_checks,
        "successful_checks": successful_checks,
        "failed_checks": failed_checks,

        "uptime_percentage": round(uptime_percentage, 2),
        "downtime_percentage": round(downtime_percentage, 2),

        "average_latency_ms": round(average_latency, 2),

        "total_incidents": total_incidents,
        "resolved_incidents": resolved_incidents
    }
