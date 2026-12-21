
from uuid import UUID

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models.membership import Membership
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.user import User


def has_permission(
    db: Session,
    *,
    user_id: UUID,
    organization_id: UUID,
    permission_key: str,
) -> bool:
    """
    Checks whether an active organization member
    has a specific active permission.

    Platform administrators are handled separately.
    """

    statement = (
        select(Permission.id)
        .select_from(Membership)
        .join(User, Membership.user_id == User.id)
        .join(Role, Membership.role_id == Role.id)
        .join(
            RolePermission,
            RolePermission.role_id == Role.id,
        )
        .join(
            Permission,
            Permission.id == RolePermission.permission_id,
        )
        .where(
            Membership.user_id == user_id,
            Membership.organization_id == organization_id,
            Membership.status == "active",
            User.is_active.is_(True),
            Role.is_active.is_(True),
            or_(
                Role.organization_id.is_(None),
                Role.organization_id == organization_id,
            ),
            Permission.key == permission_key,
            Permission.is_active.is_(True),
        )
        .limit(1)
    )

    return db.scalar(statement) is not None
