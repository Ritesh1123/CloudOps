
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog


def create_audit_log(
    db: Session,
    user_id: int | None,
    action: str,
    resource_type: str,
    resource_id: int | None,
    description: str,
    ip_address: str | None = None,
) -> AuditLog:

    audit_log = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        description=description,
        ip_address=ip_address,
    )

    db.add(audit_log)
    db.flush()

    return audit_log


def get_audit_logs(
    db: Session,
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[AuditLog], int]:

    offset = (page - 1) * page_size

    total = db.scalar(
        select(func.count()).select_from(AuditLog)
    ) or 0

    statement = (
        select(AuditLog)
        .order_by(
            AuditLog.created_at.desc(),
            AuditLog.id.desc(),
        )
        .offset(offset)
        .limit(page_size)
    )

    logs = list(db.scalars(statement).all())

    return logs, total


def get_audit_log_by_id(
    db: Session,
    audit_id: int,
) -> AuditLog | None:

    return db.get(AuditLog, audit_id)
