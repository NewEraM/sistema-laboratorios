from app.core.database import SessionLocal
from test_user_config import get_test_user, update_test_password

import os


def main() -> None:
    password = os.environ.get("LABCONTROL_TEST_PASSWORD")

    if not password:
        raise ValueError(
            "Defina a variável LABCONTROL_TEST_PASSWORD."
        )

    with SessionLocal.begin() as db:
        user = get_test_user(db)

        update_test_password(
            db=db,
            user=user,
            password=password,
        )

        print("[OK] Nova senha validada.")
        print("[OK] Versão da sessão:", user.session_version)

    print("[OK] Senha redefinida.")
    print("[OK] Sessões anteriores invalidadas.")


if __name__ == "__main__":
    main()