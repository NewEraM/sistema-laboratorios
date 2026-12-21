
from secrets import token_urlsafe

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.membership import Membership
from app.models.user import User


EMAIL = "admin-e1686f90@example.invalid"


def main() -> None:
    new_password = token_urlsafe(24)
    organization_id = None

    with SessionLocal.begin() as db:
        user = db.scalar(
            select(User).where(User.email == EMAIL)
        )

        if user is None:
            raise RuntimeError("Test user not found.")

        membership = db.scalar(
            select(Membership).where(
                Membership.user_id == user.id,
                Membership.status == "active",
            )
        )

        if membership is None:
            raise RuntimeError("Active membership not found.")

        user.password_hash = hash_password(new_password)
        organization_id = str(membership.organization_id)

    print("Test password successfully reset.")
    print(f"Email: {EMAIL}")
    print(f"New temporary password: {new_password}")
    print(f"Organization ID: {organization_id}")


if __name__ == "__main__":
    main()
