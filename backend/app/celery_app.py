from celery import Celery
from celery.schedules import crontab

from app.core.config import settings

celery_app = Celery(
    "cloudops",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks.monitoring_tasks"]
)

celery_app.conf.update(
    timezone="UTC",
    enable_utc=True,
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    task_track_started=True,
    broker_connection_retry_on_startup=True,
)

celery_app.conf.beat_schedule = {
    "schedule-service-monitoring": {
        "task": "app.tasks.monitoring_tasks.run_scheduled_monitoring",
        "schedule": 30.0,
    }
}