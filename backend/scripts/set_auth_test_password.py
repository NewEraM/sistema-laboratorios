
from getpass import getpass

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password, verify_password
from app.models.user import User


EMAIL = "admin-e1686f90@example.com"


def main() -> None:
    password = getpass("Digite a nova senha: ")
    confirmation = getpass("Confirme a nova senha: ")

    if password != confirmation:
        raise ValueError("As senhas não coincidem.")

    if len(password) < 14:
        raise ValueError("Use uma senha com pelo menos 14 caracteres.")

    if len(password) > 128:
        raise ValueError("A senha deve ter no máximo 128 caracteres.")

    with SessionLocal.begin() as db:
        user = db.scalar(
            select(User).where(User.email == EMAIL)
        )

        if user is None:
            raise RuntimeError("Usuário de teste não encontrado.")

        user.password_hash = hash_password(password)
        db.flush()

        if not verify_password(password, user.password_hash):
            raise RuntimeError("Falha na validação da nova senha.")

    print("Senha redefinida e verificada com sucesso.")


if __name__ == "__main__":
    main()
