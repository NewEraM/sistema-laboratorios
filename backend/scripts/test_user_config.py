import os

from sqlalchemy import select

from app.core.security import hash_password, verify_password
from app.models.user import User


def get_test_email() -> str:
    email = os.environ.get(
        "LABCONTROL_TEST_EMAIL", ""
    ).strip().lower()

    if not email:
        raise RuntimeError(
            "Defina LABCONTROL_TEST_EMAIL com o e-mail "
            "da conta de teste."
        )

    if not email.endswith("@example.com"):
        raise ValueError(
            "O script aceita somente contas @example.com."
        )

    return email


def get_test_user(db) -> User:
    email = get_test_email()

    user = db.scalar(
        select(User).where(User.email == email)
    )

    if user is None:
        raise RuntimeError(
            "Usuário de teste não encontrado."
        )

    return user


def update_test_password(db, user: User, password: str) -> None:
    if not 14 <= len(password) <= 128:
        raise ValueError(
            "A senha deve ter entre 14 e 128 caracteres."
        )

    user.password_hash = hash_password(password)
    user.session_version += 1

    db.flush()

    if not verify_password(password, user.password_hash):
        raise RuntimeError(
            "Falha na validação da nova senha."
        )