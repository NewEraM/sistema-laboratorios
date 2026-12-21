
from sqlalchemy import update

from app.core.database import engine
from app.models.user import User


OLD_EMAIL = "admin-e1686f90@example.invalid"
NEW_EMAIL = "admin-e1686f90@example.com"


def main() -> None:
    with engine.begin() as connection:
        result = connection.execute(
            update(User)
            .where(User.email == OLD_EMAIL)
            .values(email=NEW_EMAIL)
        )

        if result.rowcount != 1:
            raise RuntimeError(
                f"Expected 1 user updated, got {result.rowcount}."
            )

    print("Test email updated successfully.")
    print(f"New email: {NEW_EMAIL}")


if __name__ == "__main__":
    main()
