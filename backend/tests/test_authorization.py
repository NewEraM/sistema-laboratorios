from uuid import uuid4

import pytest

from app.models.membership import Membership
from app.models.organization import Organization
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.user import User
from app.services.authorization import has_permission


@pytest.fixture
def rbac_context(db_session):
    suffix = uuid4().hex

    organization = Organization(
        name=f"Pytest Organization {suffix[:8]}",
    )

    user = User(
        full_name="Pytest Authorization User",
        email=f"pytest-{suffix}@example.invalid",
        password_hash="temporary-test-hash",
        is_active=True,
    )

    db_session.add_all([organization, user])
    db_session.flush()

    role = Role(
        organization_id=organization.id,
        name="Pytest Test Role",
        key=f"pytest_role_{suffix}",
        is_system=False,
        is_active=True,
    )

    permission = Permission(
        key=f"pytest.permission.{suffix}",
        name="Pytest Test Permission",
        module="pytest",
        is_active=True,
    )

    db_session.add_all([role, permission])
    db_session.flush()

    membership = Membership(
        user_id=user.id,
        organization_id=organization.id,
        role_id=role.id,
        status="active",
    )

    role_permission = RolePermission(
        role_id=role.id,
        permission_id=permission.id,
    )

    db_session.add_all([membership, role_permission])
    db_session.flush()

    return {
        "organization": organization,
        "user": user,
        "role": role,
        "permission": permission,
        "membership": membership,
        "role_permission": role_permission,
    }


def test_has_permission_allows_authorized_user(
    db_session,
    rbac_context,
):
    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=rbac_context["organization"].id,
        permission_key=rbac_context["permission"].key,
    ) is True


def test_has_permission_denies_ungranted_permission(
    db_session,
    rbac_context,
):
    db_session.delete(rbac_context["role_permission"])
    db_session.flush()

    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=rbac_context["organization"].id,
        permission_key=rbac_context["permission"].key,
    ) is False


def test_has_permission_denies_inactive_membership(
    db_session,
    rbac_context,
):
    rbac_context["membership"].status = "inactive"
    db_session.flush()

    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=rbac_context["organization"].id,
        permission_key=rbac_context["permission"].key,
    ) is False


def test_has_permission_denies_inactive_user(
    db_session,
    rbac_context,
):
    rbac_context["user"].is_active = False
    db_session.flush()

    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=rbac_context["organization"].id,
        permission_key=rbac_context["permission"].key,
    ) is False


def test_has_permission_denies_inactive_role(
    db_session,
    rbac_context,
):
    rbac_context["role"].is_active = False
    db_session.flush()

    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=rbac_context["organization"].id,
        permission_key=rbac_context["permission"].key,
    ) is False


def test_has_permission_denies_inactive_permission(
    db_session,
    rbac_context,
):
    rbac_context["permission"].is_active = False
    db_session.flush()

    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=rbac_context["organization"].id,
        permission_key=rbac_context["permission"].key,
    ) is False


def test_has_permission_denies_role_outside_organization_scope(
    db_session,
    rbac_context,
):
    other_organization = Organization(
        name=f"Other Organization {uuid4().hex[:8]}",
    )

    db_session.add(other_organization)
    db_session.flush()

    mismatched_membership = Membership(
        user_id=rbac_context["user"].id,
        organization_id=other_organization.id,
        role_id=rbac_context["role"].id,
        status="active",
    )

    db_session.add(mismatched_membership)
    db_session.flush()

    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=other_organization.id,
        permission_key=rbac_context["permission"].key,
    ) is False


def test_has_permission_allows_global_system_role(
    db_session,
    rbac_context,
):
    rbac_context["role"].organization_id = None
    rbac_context["role"].is_system = True
    db_session.flush()

    assert has_permission(
        db_session,
        user_id=rbac_context["user"].id,
        organization_id=rbac_context["organization"].id,
        permission_key=rbac_context["permission"].key,
    ) is True
