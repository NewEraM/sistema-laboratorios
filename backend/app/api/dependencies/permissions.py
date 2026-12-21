
from collections.abc import Callable
from uuid import UUID

from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.services.authorization import has_permission


def require_permission(
    permission_key: str,
    current_user_dependency: Callable[..., User],
):
    """
    Creates a FastAPI dependency that checks
    whether the authenticated user has a permission
    within the requested organization.
    """

    def permission_checker(
        organization_id: UUID,
        db: Session = Depends(get_db),
        current_user: User = Depends(current_user_dependency),
    ) -> User:

        if not current_user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Inactive user.",
            )

        allowed = has_permission(
            db,
            user_id=current_user.id,
            organization_id=organization_id,
            permission_key=permission_key,
        )

        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action.",
            )

        return current_user

    return permission_checker
