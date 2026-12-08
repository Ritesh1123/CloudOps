
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user

from app.schemas.analytics import (
    ServiceAnalyticsResponse,
    AllServicesAnalyticsResponse
)

from app.services.analytics_service import (
    get_service_analytics,
    get_all_services_analytics,
    get_analytics_summary
)


router = APIRouter(
    prefix="/analytics",
    tags=["Service Analytics"]
)


# Analytics for one service
@router.get(
    "/services/{service_id}",
    response_model=ServiceAnalyticsResponse
)
def service_analytics(
    service_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    analytics = get_service_analytics(db, service_id)

    if analytics is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found"
        )

    return analytics


# Analytics for all services
@router.get(
    "/services",
    response_model=list[ServiceAnalyticsResponse]
)
def all_services_analytics(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_all_services_analytics(db)


# Overall CloudOps analytics summary
@router.get(
    "/summary",
    response_model=AllServicesAnalyticsResponse
)
def analytics_summary(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_analytics_summary(db)
