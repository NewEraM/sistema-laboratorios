from getpass import getpass

from app.core.database import SessionLocal
from app.core.security import verify_password
from test_user_config import get_test_user


def main() -> None:
    password = getpass("Digite a senha que deseja verificar: ")

    with SessionLocal() as db:
        user = get_test_user(db)

        print("[OK] Usuário encontrado.")
        print("Conta ativa:", user.is_active)
        print("Versão da sessão:", user.session_version)

        matches = verify_password(
            password,
            user.password_hash,
        )

        print("Senha corresponde ao banco:", matches)


if __name__ == "__main__":
    main()