
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import require_roles
from app.models.user import User, UserRole
from app.schemas.audit_logs import (
    AuditLogResponse,
    AuditLogListResponse,
)
from app.services.audit_service import (
    get_audit_logs,
    get_audit_log_by_id,
)

router = APIRouter(
    prefix="/audit-logs",
    tags=["Audit Logs"],
)


@router.get(
    "",
    response_model=AuditLogListResponse,
)
def list_audit_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    ),
):
    logs, total = get_audit_logs(
        db=db,
        page=page,
        page_size=page_size,
    )

    return {
        "items": logs,
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get(
    "/{audit_id}",
    response_model=AuditLogResponse,
)
def audit_log_details(
    audit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(UserRole.ADMIN)
    ),
):
    audit_log = get_audit_log_by_id(
        db=db,
        audit_id=audit_id,
    )

    if audit_log is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Audit log not found",
        )

    return audit_log
