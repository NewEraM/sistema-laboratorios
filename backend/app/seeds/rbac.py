
from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission


PERMISSIONS = [
    ("dashboard.read", "Consultar painel", "dashboard"),

    ("laboratories.read", "Consultar laboratórios", "laboratories"),
    ("laboratories.create", "Cadastrar laboratórios", "laboratories"),
    ("laboratories.update", "Editar laboratórios", "laboratories"),
    ("laboratories.archive", "Arquivar laboratórios", "laboratories"),

    ("users.read", "Consultar usuários", "users"),
    ("users.invite", "Convidar usuários", "users"),
    ("users.update", "Editar usuários", "users"),
    ("users.deactivate", "Desativar usuários", "users"),

    ("roles.read", "Consultar papéis", "roles"),
    ("roles.create", "Criar papéis", "roles"),
    ("roles.update", "Editar papéis", "roles"),
    ("roles.assign", "Atribuir papéis", "roles"),

    ("equipment.read", "Consultar equipamentos", "equipment"),
    ("equipment.create", "Cadastrar equipamentos", "equipment"),
    ("equipment.update", "Editar equipamentos", "equipment"),
    ("equipment.archive", "Arquivar equipamentos", "equipment"),

    ("maintenance.read", "Consultar manutenções", "maintenance"),
    ("maintenance.create", "Criar manutenções", "maintenance"),
    ("maintenance.update", "Editar manutenções", "maintenance"),
    ("maintenance.assign", "Atribuir manutenções", "maintenance"),
    ("maintenance.complete", "Concluir manutenções", "maintenance"),

    ("inventory.read", "Consultar inventário", "inventory"),
    ("inventory.create", "Cadastrar itens", "inventory"),
    ("inventory.update", "Editar itens", "inventory"),
    ("inventory.move", "Movimentar itens", "inventory"),

    ("documents.read", "Consultar documentos", "documents"),
    ("documents.create", "Criar documentos", "documents"),
    ("documents.update", "Editar documentos", "documents"),
    ("documents.submit", "Enviar documentos para revisão", "documents"),
    ("documents.review", "Revisar documentos", "documents"),
    ("documents.approve", "Aprovar documentos", "documents"),
    ("documents.publish", "Publicar documentos", "documents"),
    ("documents.archive", "Arquivar documentos", "documents"),

    ("quality.read", "Consultar qualidade", "quality"),
    ("quality.manage", "Administrar qualidade", "quality"),

    ("nonconformities.read", "Consultar não conformidades", "nonconformities"),
    ("nonconformities.create", "Registrar não conformidades", "nonconformities"),
    ("nonconformities.update", "Editar não conformidades", "nonconformities"),
    ("nonconformities.close", "Encerrar não conformidades", "nonconformities"),

    ("audit.read", "Consultar auditoria", "audit"),
    ("audit.export", "Exportar auditorias", "audit"),

    ("reports.read", "Consultar relatórios", "reports"),
    ("reports.export", "Exportar relatórios", "reports"),

    ("finance.read", "Consultar financeiro", "finance"),
    ("finance.manage", "Administrar financeiro", "finance"),

    ("clients.read", "Consultar clientes", "clients"),
    ("clients.manage", "Administrar clientes", "clients"),

    ("contracts.read", "Consultar contratos", "contracts"),
    ("contracts.manage", "Administrar contratos", "contracts"),
]


ROLE_DEFINITIONS = {
    "organization_admin": (
        "Administrador da instituição",
        "Administra os usuários, papéis, laboratórios e módulos da instituição.",
    ),
    "lab_manager": (
        "Gestor de laboratório",
        "Administra a operação dos laboratórios e seus recursos.",
    ),
    "quality_manager": (
        "Gestor da qualidade",
        "Administra revisões, aprovações, qualidade e auditorias.",
    ),
    "technician": (
        "Técnico",
        "Executa atividades operacionais e registra informações.",
    ),
    "viewer": (
        "Visualizador",
        "Possui acesso somente para consulta.",
    ),
}


ROLE_PERMISSIONS = {
    "organization_admin": {
        permission[0] for permission in PERMISSIONS
    },

    "lab_manager": {
        "dashboard.read",
        "laboratories.read",
        "laboratories.update",
        "users.read",
        "equipment.read",
        "equipment.create",
        "equipment.update",
        "maintenance.read",
        "maintenance.create",
        "maintenance.update",
        "maintenance.assign",
        "maintenance.complete",
        "inventory.read",
        "inventory.create",
        "inventory.update",
        "inventory.move",
        "documents.read",
        "documents.create",
        "documents.update",
        "documents.submit",
        "quality.read",
        "nonconformities.read",
        "nonconformities.create",
        "nonconformities.update",
        "audit.read",
        "reports.read",
        "reports.export",
    },

    "quality_manager": {
        "dashboard.read",
        "laboratories.read",
        "users.read",
        "documents.read",
        "documents.create",
        "documents.update",
        "documents.submit",
        "documents.review",
        "documents.approve",
        "documents.publish",
        "documents.archive",
        "quality.read",
        "quality.manage",
        "nonconformities.read",
        "nonconformities.create",
        "nonconformities.update",
        "nonconformities.close",
        "audit.read",
        "audit.export",
        "reports.read",
        "reports.export",
    },

    "technician": {
        "dashboard.read",
        "laboratories.read",
        "equipment.read",
        "maintenance.read",
        "maintenance.create",
        "maintenance.update",
        "maintenance.complete",
        "inventory.read",
        "inventory.move",
        "documents.read",
        "documents.create",
        "documents.submit",
        "quality.read",
        "nonconformities.read",
        "nonconformities.create",
        "reports.read",
    },

    "viewer": {
        "dashboard.read",
        "laboratories.read",
        "equipment.read",
        "maintenance.read",
        "inventory.read",
        "documents.read",
        "quality.read",
        "nonconformities.read",
        "reports.read",
    },
}


def seed_rbac() -> None:
    with SessionLocal.begin() as db:
        permissions_by_key = {}

        # Create permissions that do not exist yet.
        for key, name, module in PERMISSIONS:
            permission = db.scalar(
                select(Permission).where(Permission.key == key)
            )

            if permission is None:
                permission = Permission(
                    key=key,
                    name=name,
                    module=module,
                    description=name,
                    is_active=True,
                )
                db.add(permission)

            permissions_by_key[key] = permission

        db.flush()

        roles_by_key = {}

        # Create the official global role templates.
        for key, (name, description) in ROLE_DEFINITIONS.items():
            role = db.scalar(
                select(Role).where(
                    Role.organization_id.is_(None),
                    Role.key == key,
                )
            )

            if role is None:
                role = Role(
                    organization_id=None,
                    name=name,
                    key=key,
                    description=description,
                    is_system=True,
                    is_active=True,
                )
                db.add(role)

            roles_by_key[key] = role

        db.flush()

        # Associate each role with its permissions.
        for role_key, permission_keys in ROLE_PERMISSIONS.items():
            role = roles_by_key[role_key]

            for permission_key in permission_keys:
                permission = permissions_by_key[permission_key]

                existing = db.scalar(
                    select(RolePermission.id).where(
                        RolePermission.role_id == role.id,
                        RolePermission.permission_id == permission.id,
                    )
                )

                if existing is None:
                    db.add(
                        RolePermission(
                            role_id=role.id,
                            permission_id=permission.id,
                        )
                    )

    print("Catálogo RBAC cadastrado com sucesso.")


if __name__ == "__main__":
    seed_rbac()
