from uuid import uuid4

import pytest

from app.core.security import hash_password
from app.models.user import User


INITIAL_PASSWORD = "Initial-Test-Password-2026!"
NEW_PASSWORD = "Updated-Test-Password-2026!"


@pytest.fixture
def auth_user(db_session):
    user = User(
        full_name="Pytest Authentication User",
        email=f"auth-{uuid4().hex}@example.com",
        password_hash=hash_password(INITIAL_PASSWORD),
        is_active=True,
    )

    db_session.add(user)
    db_session.flush()

    return user


def login(client, email, password):
    return client.post(
        "/api/v1/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )


def test_login_returns_access_token(client, auth_user):
    response = login(client, auth_user.email, INITIAL_PASSWORD)

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]


def test_login_rejects_incorrect_password(client, auth_user):
    response = login(client, auth_user.email, "Incorrect-Password-2026!")

    assert response.status_code == 401


def test_login_rejects_nonexistent_user(client):
    response = login(
        client,
        "missing-user@example.com",
        INITIAL_PASSWORD,
    )

    assert response.status_code == 401


def test_login_rejects_inactive_user(client, db_session, auth_user):
    auth_user.is_active = False
    db_session.flush()

    response = login(client, auth_user.email, INITIAL_PASSWORD)

    assert response.status_code == 401


def test_login_is_case_insensitive(client, auth_user):
    response = login(
        client,
        auth_user.email.upper(),
        INITIAL_PASSWORD,
    )

    assert response.status_code == 200


def test_profile_requires_authentication(client):
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 401


def test_profile_returns_authenticated_user(client, auth_user):
    login_response = login(client, auth_user.email, INITIAL_PASSWORD)
    token = login_response.json()["access_token"]

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["id"] == str(auth_user.id)
    assert response.json()["email"] == auth_user.email
    assert response.json()["full_name"] == auth_user.full_name
    assert response.json()["is_active"] is True


def test_profile_rejects_invalid_token(client):
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401


def test_profile_update_normalizes_full_name(client, auth_user):
    token = login(
        client,
        auth_user.email,
        INITIAL_PASSWORD,
    ).json()["access_token"]

    response = client.patch(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "  Updated    Test User  "},
    )

    assert response.status_code == 200
    assert response.json()["full_name"] == "Updated Test User"


def test_profile_update_rejects_short_name(client, auth_user):
    token = login(
        client,
        auth_user.email,
        INITIAL_PASSWORD,
    ).json()["access_token"]

    response = client.patch(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "A"},
    )

    assert response.status_code == 422


def test_change_password_rejects_incorrect_current_password(
    client,
    auth_user,
):
    token = login(
        client,
        auth_user.email,
        INITIAL_PASSWORD,
    ).json()["access_token"]

    response = client.post(
        "/api/v1/auth/me/change-password",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "current_password": "Incorrect-Password-2026!",
            "new_password": NEW_PASSWORD,
            "confirm_password": NEW_PASSWORD,
        },
    )

    assert response.status_code == 400


def test_change_password_rejects_password_mismatch(
    client,
    auth_user,
):
    token = login(
        client,
        auth_user.email,
        INITIAL_PASSWORD,
    ).json()["access_token"]

    response = client.post(
        "/api/v1/auth/me/change-password",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "current_password": INITIAL_PASSWORD,
            "new_password": NEW_PASSWORD,
            "confirm_password": "Different-Password-2026!",
        },
    )

    assert response.status_code == 422


def test_password_change_invalidates_old_token_and_allows_new_login(
    client,
    auth_user,
):
    old_token = login(
        client,
        auth_user.email,
        INITIAL_PASSWORD,
    ).json()["access_token"]

    change_response = client.post(
        "/api/v1/auth/me/change-password",
        headers={"Authorization": f"Bearer {old_token}"},
        json={
            "current_password": INITIAL_PASSWORD,
            "new_password": NEW_PASSWORD,
            "confirm_password": NEW_PASSWORD,
        },
    )

    assert change_response.status_code == 204

    old_token_response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {old_token}"},
    )

    assert old_token_response.status_code == 401

    old_password_login = login(
        client,
        auth_user.email,
        INITIAL_PASSWORD,
    )

    assert old_password_login.status_code == 401

    new_password_login = login(
        client,
        auth_user.email,
        NEW_PASSWORD,
    )

    assert new_password_login.status_code == 200

    new_token = new_password_login.json()["access_token"]

    new_token_response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {new_token}"},
    )

    assert new_token_response.status_code == 200
