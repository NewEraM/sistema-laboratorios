from getpass import getpass

from app.core.database import SessionLocal
from test_user_config import get_test_user, update_test_password


def main() -> None:
    password = getpass("Digite a nova senha: ")
    confirmation = getpass("Confirme a nova senha: ")

    if password != confirmation:
        raise ValueError("As senhas não coincidem.")

    with SessionLocal.begin() as db:
        user = get_test_user(db)

        update_test_password(
            db=db,
            user=user,
            password=password,
        )

        print("[OK] Nova senha validada.")
        print("[OK] Versão da sessão:", user.session_version)

    print("[OK] Senha redefinida com sucesso.")
    print("[OK] Sessões anteriores invalidadas.")


if __name__ == "__main__":
    main()
