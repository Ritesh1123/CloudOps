
from fastapi import APIRouter, Depends, Query, Request, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, UserRole

from app.schemas.services import (
    ServiceCreate,
    ServiceUpdate,
    ServiceResponse,
    ServiceListResponse,
)

from app.core.dependencies import (
    get_current_user,
    require_roles,
)

from app.services.service_service import (
    create_service,
    get_services,
    get_service_by_id,
    update_service,
    deactivate_service,
)

from app.services.audit_service import create_audit_log


router = APIRouter(
    prefix="/services",
    tags=["Service Management"],
)


# --------------------------------------------------
# CREATE SERVICE
# --------------------------------------------------

@router.post(
    "",
    response_model=ServiceResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_service(
    service_data: ServiceCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.DEVELOPER)
    ),
):
    service = create_service(
        db,
        service_data,
        current_user,
    )

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="CREATE",
        resource_type="SERVICE",
        resource_id=service.id,
        description=f"Created service: {service.name}",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return service


# --------------------------------------------------
# GET ALL SERVICES
# --------------------------------------------------

@router.get(
    "",
    response_model=ServiceListResponse,
)
def list_services(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    environment: str | None = Query(
        default=None,
        pattern="^(DEVELOPMENT|STAGING|PRODUCTION)$",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_services(
        db,
        page,
        page_size,
        environment,
    )


# --------------------------------------------------
# DEACTIVATE SERVICE
# --------------------------------------------------

@router.patch(
    "/{service_id}/deactivate",
    response_model=ServiceResponse,
)
def deactivate_service_endpoint(
    service_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    ),
):
    service = deactivate_service(db, service_id)

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="DEACTIVATE",
        resource_type="SERVICE",
        resource_id=service.id,
        description=f"Deactivated service: {service.name}",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return service


# --------------------------------------------------
# GET SERVICE BY ID
# --------------------------------------------------

@router.get(
    "/{service_id}",
    response_model=ServiceResponse,
)
def service_details(
    service_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_service_by_id(db, service_id)


# --------------------------------------------------
# UPDATE SERVICE
# --------------------------------------------------

@router.patch(
    "/{service_id}",
    response_model=ServiceResponse,
)
def edit_service(
    service_id: int,
    service_data: ServiceUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.DEVELOPER)
    ),
):
    service = update_service(
        db,
        service_id,
        service_data,
    )

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="UPDATE",
        resource_type="SERVICE",
        resource_id=service.id,
        description=f"Updated service: {service.name}",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return service


# --------------------------------------------------
# DELETE / DEACTIVATE SERVICE (BACKWARD COMPATIBILITY)
# --------------------------------------------------

@router.delete(
    "/{service_id}",
    response_model=ServiceResponse,
)
def remove_service(
    service_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    ),
):
    service = deactivate_service(db, service_id)

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="DEACTIVATE",
        resource_type="SERVICE",
        resource_id=service.id,
        description=f"Deactivated service: {service.name}",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return service
