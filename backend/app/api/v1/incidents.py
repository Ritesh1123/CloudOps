
from fastapi import APIRouter, Depends, Query, Request, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, UserRole
from app.models.incident import IncidentStatus, IncidentSeverity

from app.core.dependencies import (
    get_current_user,
    require_roles,
)

from app.schemas.incidents import (
    IncidentCreate,
    IncidentAssign,
    IncidentStatusUpdate,
    IncidentCommentCreate,
    IncidentResponse,
    IncidentListResponse,
    IncidentCommentResponse,
    IncidentHistoryResponse,
)

from app.services.incident_service import (
    create_incident,
    list_incidents,
    get_incident,
    assign_incident,
    update_incident_status,
    add_incident_comment,
    get_incident_comments,
    get_incident_history,
)

from app.services.audit_service import create_audit_log


router = APIRouter(
    prefix="/incidents",
    tags=["Incident Management"],
)


# --------------------------------------------------
# CREATE INCIDENT
# --------------------------------------------------

@router.post(
    "",
    response_model=IncidentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_incident(
    data: IncidentCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.DEVELOPER)
    ),
):
    incident = create_incident(
        db,
        data,
        current_user,
    )

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="CREATE",
        resource_type="INCIDENT",
        resource_id=incident.id,
        description=f"Created incident: {incident.title}",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return incident


# --------------------------------------------------
# GET ALL INCIDENTS
# --------------------------------------------------

@router.get(
    "",
    response_model=IncidentListResponse,
)
def get_all_incidents(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    incident_status: IncidentStatus | None = Query(
        default=None,
        alias="status",
    ),
    severity: IncidentSeverity | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_incidents(
        db,
        page,
        page_size,
        incident_status,
        severity,
    )


# --------------------------------------------------
# GET INCIDENT BY ID
# --------------------------------------------------

@router.get(
    "/{incident_id}",
    response_model=IncidentResponse,
)
def get_incident_details(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_incident(db, incident_id)


# --------------------------------------------------
# ASSIGN INCIDENT
# --------------------------------------------------

@router.patch(
    "/{incident_id}/assign",
    response_model=IncidentResponse,
)
def assign_incident_to_user(
    incident_id: int,
    data: IncidentAssign,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.DEVELOPER)
    ),
):
    incident = assign_incident(
        db,
        incident_id,
        data.assigned_to_id,
    )

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="ASSIGN",
        resource_type="INCIDENT",
        resource_id=incident.id,
        description=(
            f"Assigned incident {incident.id} "
            f"to user {incident.assigned_to_id}"
        ),
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return incident


# --------------------------------------------------
# UPDATE INCIDENT STATUS
# --------------------------------------------------

@router.patch(
    "/{incident_id}/status",
    response_model=IncidentResponse,
)
def change_incident_status(
    incident_id: int,
    data: IncidentStatusUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN, UserRole.DEVELOPER)
    ),
):
    # Retrieve the incident before changing its status.
    incident = get_incident(db, incident_id)

    old_status = incident.status

    # Preserve your existing status transition validation.
    incident = update_incident_status(
        db,
        incident_id,
        data.status,
        current_user,
    )

    new_status = incident.status

    old_status_value = getattr(old_status, "value", old_status)
    new_status_value = getattr(new_status, "value", new_status)

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="STATUS_CHANGE",
        resource_type="INCIDENT",
        resource_id=incident.id,
        description=(
            f"Incident {incident.id} status changed "
            f"from {old_status_value} to {new_status_value}"
        ),
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return incident


# --------------------------------------------------
# CREATE INCIDENT COMMENT
# --------------------------------------------------

@router.post(
    "/{incident_id}/comments",
    response_model=IncidentCommentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_incident_comment(
    incident_id: int,
    data: IncidentCommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return add_incident_comment(
        db,
        incident_id,
        data.comment,
        current_user,
    )


# --------------------------------------------------
# GET INCIDENT COMMENTS
# --------------------------------------------------

@router.get(
    "/{incident_id}/comments",
    response_model=list[IncidentCommentResponse],
)
def list_incident_comments(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_incident_comments(db, incident_id)


# --------------------------------------------------
# GET INCIDENT HISTORY
# --------------------------------------------------

@router.get(
    "/{incident_id}/history",
    response_model=list[IncidentHistoryResponse],
)
def list_incident_history(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_incident_history(db, incident_id)
