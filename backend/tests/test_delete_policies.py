from uuid import uuid4

import pytest
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError

from app.models.laboratory import Laboratory
from app.models.membership import Membership
from app.models.organization import Organization
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.user import User


def create_organization(db_session):
    organization = Organization(
        name=f"Delete Test {uuid4().hex[:8]}",
    )
    db_session.add(organization)
    db_session.flush()
    return organization


def create_user(db_session):
    user = User(
        full_name="Delete Policy Test User",
        email=f"delete-{uuid4().hex}@example.com",
        password_hash="temporary-test-hash",
    )
    db_session.add(user)
    db_session.flush()
    return user


def create_role(db_session, organization_id, source_role_id=None):
    role = Role(
        organization_id=organization_id,
        source_role_id=source_role_id,
        name="Delete Policy Test Role",
        key=f"delete_role_{uuid4().hex}",
        is_system=organization_id is None,
        is_active=True,
    )
    db_session.add(role)
    db_session.flush()
    return role


def create_membership(db_session, organization, user, role):
    membership = Membership(
        user_id=user.id,
        organization_id=organization.id,
        role_id=role.id,
        status="active",
    )
    db_session.add(membership)
    db_session.flush()
    return membership


def create_permission(db_session):
    permission = Permission(
        key=f"delete.permission.{uuid4().hex}",
        name="Delete Policy Permission",
        module="tests",
        is_active=True,
    )
    db_session.add(permission)
    db_session.flush()
    return permission


def test_organization_delete_restricted_by_laboratory(db_session):
    organization = create_organization(db_session)

    laboratory = Laboratory(
        organization_id=organization.id,
        name="Delete Policy Laboratory",
        status="active",
    )
    db_session.add(laboratory)
    db_session.flush()

    with pytest.raises(IntegrityError):
        db_session.execute(
            delete(Organization).where(
                Organization.id == organization.id
            )
        )


def test_organization_delete_restricted_by_membership(db_session):
    organization = create_organization(db_session)
    user = create_user(db_session)
    role = create_role(db_session, organization.id)

    create_membership(db_session, organization, user, role)

    with pytest.raises(IntegrityError):
        db_session.execute(
            delete(Organization).where(
                Organization.id == organization.id
            )
        )


def test_user_delete_restricted_by_membership(db_session):
    organization = create_organization(db_session)
    user = create_user(db_session)
    role = create_role(db_session, organization.id)

    create_membership(db_session, organization, user, role)

    with pytest.raises(IntegrityError):
        db_session.execute(
            delete(User).where(User.id == user.id)
        )


def test_role_delete_restricted_by_membership(db_session):
    organization = create_organization(db_session)
    user = create_user(db_session)
    role = create_role(db_session, organization.id)

    create_membership(db_session, organization, user, role)

    with pytest.raises(IntegrityError):
        db_session.execute(
            delete(Role).where(Role.id == role.id)
        )


def test_organization_delete_restricted_by_scoped_role(db_session):
    organization = create_organization(db_session)
    role = create_role(db_session, organization.id)

    with pytest.raises(IntegrityError):
        db_session.execute(
            delete(Organization).where(
                Organization.id == organization.id
            )
        )


def test_permission_delete_restricted_by_role_permission(db_session):
    organization = create_organization(db_session)
    role = create_role(db_session, organization.id)
    permission = create_permission(db_session)

    association = RolePermission(
        role_id=role.id,
        permission_id=permission.id,
    )
    db_session.add(association)
    db_session.flush()

    with pytest.raises(IntegrityError):
        db_session.execute(
            delete(Permission).where(
                Permission.id == permission.id
            )
        )


def test_role_delete_cascades_role_permissions(db_session):
    organization = create_organization(db_session)
    role = create_role(db_session, organization.id)
    permission = create_permission(db_session)

    association = RolePermission(
        role_id=role.id,
        permission_id=permission.id,
    )
    db_session.add(association)
    db_session.flush()

    db_session.execute(
        delete(Role).where(Role.id == role.id)
    )

    remaining = db_session.scalar(
        select(RolePermission).where(
            RolePermission.role_id == role.id
        )
    )

    assert remaining is None


def test_deleting_source_role_sets_reference_to_null(db_session):
    organization = create_organization(db_session)

    source_role = create_role(db_session, organization.id)
    derived_role = create_role(
        db_session,
        organization.id,
        source_role_id=source_role.id,
    )

    db_session.execute(
        delete(Role).where(Role.id == source_role.id)
    )

    db_session.expire(derived_role, ["source_role_id"])

    assert derived_role.source_role_id is None
