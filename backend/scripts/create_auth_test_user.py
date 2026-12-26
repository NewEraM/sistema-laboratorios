from getpass import getpass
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
    email = f"admin-{suffix}@example.com"

    password = getpass("Digite a senha da nova conta: ")
    confirmation = getpass("Confirme a senha: ")

    if password != confirmation:
        raise ValueError("As senhas não coincidem.")

    if not 14 <= len(password) <= 128:
        raise ValueError(
            "A senha deve ter entre 14 e 128 caracteres."
        )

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

        organization_id = organization.id

        membership = Membership(
            user_id=user.id,
            organization_id=organization_id,
            role_id=role.id,
            status="active",
        )
        db.add(membership)

    print("\n[OK] Conta de teste criada.")
    print(f"E-mail: {email}")
    print("Senha cadastrada sem exibição no terminal.")
    print("Perfil: organization_admin")
    print(f"Organization ID: {organization_id}")


if __name__ == "__main__":
    main()