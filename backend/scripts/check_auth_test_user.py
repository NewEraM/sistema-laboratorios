
from getpass import getpass

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import verify_password
from app.models.user import User


EMAIL = "admin-e1686f90@example.com"


def main() -> None:
    password = getpass("Digite a senha que deseja testar: ")

    with SessionLocal() as db:
        user = db.scalar(
            select(User).where(User.email == EMAIL)
        )

        if user is None:
            print("[ERROR] Usuário não encontrado.")
            return

        print("[OK] Usuário encontrado.")
        print("Conta ativa:", user.is_active)

        matches = verify_password(
            password,
            user.password_hash,
        )

        print("Senha corresponde ao banco:", matches)


if __name__ == "__main__":
    main()
