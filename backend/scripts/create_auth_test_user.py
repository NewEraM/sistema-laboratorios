
from secrets import token_urlsafe
from uuid import uuid4

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.membership import Membership
from app.models.organization import Organization
from app.models.role import Role
from app.models.user import User


def main() -> None:
    suffix = uuid4().hex[:8]
    email = f"admin-{suffix}@example.invalid"
    password = token_urlsafe(18)

    with SessionLocal.begin() as db:
        role = db.scalar(
            select(Role).where(
                Role.organization_id.is_(None),
                Role.key == "organization_admin",
                Role.is_active.is_(True),
            )
        )

        if role is None:
            raise RuntimeError(
                "Default organization_admin role not found."
            )

        organization = Organization(
            name=f"LabControl Test {suffix}"
        )
        db.add(organization)

        user = User(
            full_name="LabControl Test Administrator",
            email=email,
            password_hash=hash_password(password),
            is_active=True,
            is_platform_admin=False,
        )
        db.add(user)

        db.flush()

        membership = Membership(
            user_id=user.id,
            organization_id=organization.id,
            role_id=role.id,
            status="active",
        )
        db.add(membership)

    print("\nTest account created successfully.")
    print(f"Email: {email}")
    print(f"Password: {password}")
    print("Role: organization_admin")
    print(f"Organization ID: {organization.id}")


if __name__ == "__main__":
    main()
