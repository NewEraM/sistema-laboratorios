
from uuid import uuid4

from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.membership import Membership
from app.models.organization import Organization
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.user import User
from app.services.authorization import has_permission


def main() -> None:
    db = SessionLocal()

    try:
        suffix = uuid4().hex

        # Create temporary test organizations and user.
        organization = Organization(
            name=f"RBAC Test {suffix[:8]}"
        )

        db.add(organization)

        user = User(
            full_name="RBAC Test User",
            email=f"rbac-{suffix}@example.invalid",
            password_hash="temporary-test-hash",
        )

        db.add(user)
        db.flush()

        # Retrieve an existing permission from the catalog.
        permission = db.scalar(
            select(Permission).where(
                Permission.key == "documents.approve"
            )
        )

        if permission is None:
            raise RuntimeError(
                "Permission documents.approve was not found."
            )

        # Create a role belonging to the test organization.
        role = Role(
            organization_id=organization.id,
            name="RBAC Test Role",
            key=f"rbac_test_{suffix}",
            description="Temporary authorization test",
            is_system=False,
            is_active=True,
        )

        db.add(role)
        db.flush()

        # Link the user to the organization and role.
        membership = Membership(
            user_id=user.id,
            organization_id=organization.id,
            role_id=role.id,
            status="active",
        )

        db.add(membership)

        # Grant only the document approval permission.
        db.add(
            RolePermission(
                role_id=role.id,
                permission_id=permission.id,
            )
        )

        db.flush()

        # Test an authorized operation.
        allowed = has_permission(
            db,
            user_id=user.id,
            organization_id=organization.id,
            permission_key="documents.approve",
        )

        assert allowed is True

        # Test an operation that was not granted.
        denied = has_permission(
            db,
            user_id=user.id,
            organization_id=organization.id,
            permission_key="finance.read",
        )

        assert denied is False

        print("[OK] Authorized permission accepted.")
        print("[OK] Unauthorized permission denied.")

        # Inactive memberships must not grant permissions.
        membership.status = "inactive"
        db.flush()

        inactive_denied = has_permission(
            db,
            user_id=user.id,
            organization_id=organization.id,
            permission_key="documents.approve",
        )

        assert inactive_denied is False

        print("[OK] Inactive membership denied.")

    finally:
        # Roll back all temporary test records.
        db.rollback()
        db.close()

    print("\nAll authorization tests passed.")


if __name__ == "__main__":
    main()
