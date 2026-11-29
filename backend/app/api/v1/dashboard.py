from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user

from app.services.dashboard_service import (
    get_dashboard_summary,
    get_recent_health_checks,
    get_service_statuses,
)

from app.schemas.dashboard import (
    DashboardSummary,
    RecentHealthCheck,
    ServiceStatusItem,
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/summary", response_model=DashboardSummary)
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_dashboard_summary(db)


@router.get("/recent-checks", response_model=list[RecentHealthCheck])
def recent_checks(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    limit = max(1, min(limit, 50))
    return get_recent_health_checks(db, limit)


@router.get("/services", response_model=list[ServiceStatusItem])
def dashboard_services(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_service_statuses(db)