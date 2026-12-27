from uuid import uuid4

import pytest
from sqlalchemy.exc import IntegrityError

from app.models.membership import Membership
from app.models.organization import Organization
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.user import User


def new_organization(**kwargs):
    return Organization(
        name=f"Test Organization {uuid4().hex[:8]}",
        **kwargs,
    )


def new_user(email=None):
    return User(
        full_name="Database Test User",
        email=email or f"db-{uuid4().hex}@example.com",
        password_hash="temporary-test-hash",
    )


def new_role(organization_id, key, is_system=False):
    return Role(
        organization_id=organization_id,
        name="Database Test Role",
        key=key,
        is_system=is_system,
        is_active=True,
    )


def test_organization_rejects_duplicate_document_number(db_session):
    document_number = "12345678000199"

    db_session.add(
        new_organization(document_number=document_number)
    )
    db_session.flush()

    db_session.add(
        new_organization(document_number=document_number)
    )

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_user_rejects_duplicate_email(db_session):
    email = f"duplicate-{uuid4().hex}@example.com"

    db_session.add(new_user(email))
    db_session.flush()

    db_session.add(new_user(email))

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_membership_rejects_duplicate_user_organization(
    db_session,
):
    organization = new_organization()
    user = new_user()
    db_session.add_all([organization, user])
    db_session.flush()

    role = new_role(None, f"global_{uuid4().hex}", True)
    db_session.add(role)
    db_session.flush()

    membership = Membership(
        user_id=user.id,
        organization_id=organization.id,
        role_id=role.id,
        status="active",
    )

    db_session.add(membership)
    db_session.flush()

    duplicate = Membership(
        user_id=user.id,
        organization_id=organization.id,
        role_id=role.id,
        status="active",
    )
    db_session.add(duplicate)

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_role_permission_rejects_duplicate_pair(db_session):
    organization = new_organization()
    db_session.add(organization)
    db_session.flush()

    role = new_role(
        organization.id,
        f"role_{uuid4().hex}",
    )
    permission = Permission(
        key=f"test.permission.{uuid4().hex}",
        name="Test Permission",
        module="tests",
        is_active=True,
    )

    db_session.add_all([role, permission])
    db_session.flush()

    association = RolePermission(
        role_id=role.id,
        permission_id=permission.id,
    )
    db_session.add(association)
    db_session.flush()

    duplicate = RolePermission(
        role_id=role.id,
        permission_id=permission.id,
    )
    db_session.add(duplicate)

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_permission_rejects_duplicate_key(db_session):
    key = f"test.permission.{uuid4().hex}"

    db_session.add(
        Permission(
            key=key,
            name="First Permission",
            module="tests",
        )
    )
    db_session.flush()

    db_session.add(
        Permission(
            key=key,
            name="Second Permission",
            module="tests",
        )
    )

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_global_role_rejects_duplicate_key(db_session):
    key = f"global_role_{uuid4().hex}"

    db_session.add(new_role(None, key, True))
    db_session.flush()

    db_session.add(new_role(None, key, True))

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_organization_role_rejects_duplicate_key(db_session):
    organization = new_organization()
    db_session.add(organization)
    db_session.flush()

    key = f"organization_role_{uuid4().hex}"

    db_session.add(
        new_role(organization.id, key)
    )
    db_session.flush()

    db_session.add(
        new_role(organization.id, key)
    )

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_different_organizations_can_use_same_role_key(
    db_session,
):
    first_organization = new_organization()
    second_organization = new_organization()

    db_session.add_all([
        first_organization,
        second_organization,
    ])
    db_session.flush()

    key = f"custom_role_{uuid4().hex}"

    first_role = new_role(first_organization.id, key)
    second_role = new_role(second_organization.id, key)

    db_session.add_all([first_role, second_role])
    db_session.flush()

    assert first_role.id != second_role.id


def test_role_scope_check_constraint_rejects_invalid_combination(
    db_session,
):
    invalid_role = new_role(
        organization_id=None,
        key=f"invalid_role_{uuid4().hex}",
        is_system=False,
    )

    db_session.add(invalid_role)

    with pytest.raises(IntegrityError):
        db_session.flush()


def test_membership_rejects_nonexistent_foreign_keys(db_session):
    membership = Membership(
        user_id=uuid4(),
        organization_id=uuid4(),
        role_id=uuid4(),
        status="active",
    )

    db_session.add(membership)

    with pytest.raises(IntegrityError):
        db_session.flush()
