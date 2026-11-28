
from datetime import datetime, timezone

from sqlalchemy import select

from app.celery_app import celery_app
from app.db.session import SessionLocal
from app.models.service import Service
from app.services.monitoring_service import run_health_check


@celery_app.task(
    name="app.tasks.monitoring_tasks.run_scheduled_monitoring"
)
def run_scheduled_monitoring():
    """
    Find active services whose monitoring interval has elapsed
    and execute their health checks.
    """

    db = SessionLocal()

    checked_services = []
    failed_tasks = []

    try:
        services = db.scalars(
            select(Service).where(Service.is_active.is_(True))
        ).all()

        now = datetime.now(timezone.utc)

        due_service_ids = []

        for service in services:
            last_checked = service.last_checked_at

            if last_checked is not None and last_checked.tzinfo is None:
                last_checked = last_checked.replace(tzinfo=timezone.utc)

            interval = service.check_interval_seconds or 60

            is_due = (
                last_checked is None
                or (now - last_checked).total_seconds() >= interval
            )

            if is_due:
                due_service_ids.append(service.id)

        for service_id in due_service_ids:
            try:
                run_health_check(db, service_id)
                checked_services.append(service_id)

            except Exception as exc:
                db.rollback()
                failed_tasks.append({
                    "service_id": service_id,
                    "error": str(exc)[:300]
                })

        return {
            "checked_services": checked_services,
            "total_checked": len(checked_services),
            "failed_tasks": failed_tasks
        }

    finally:
        db.close()
