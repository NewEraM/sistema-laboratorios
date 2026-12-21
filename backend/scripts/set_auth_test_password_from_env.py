import os

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password, verify_password
from app.models.user import User


EMAIL = "admin-e1686f90@example.com"


def main() -> None:
    password = os.environ.get("LABCONTROL_TEST_PASSWORD")

    if not password or not 14 <= len(password) <= 128:
        raise ValueError("Senha ausente ou com tamanho inválido.")

    with SessionLocal.begin() as db:
        user = db.scalar(
            select(User).where(User.email == EMAIL)
        )

        if user is None:
            raise RuntimeError("Usuário de teste não encontrado.")

        user.password_hash = hash_password(password)
        db.flush()

        if not verify_password(password, user.password_hash):
            raise RuntimeError("Falha na verificação da senha.")

    print("[OK] Senha atualizada e verificada no PostgreSQL.")


if __name__ == "__main__":
    main()