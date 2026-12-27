from io import BytesIO
from uuid import uuid4

import pytest
from PIL import Image

from app.core.security import hash_password
from app.models.user import User
from app.services import avatar_storage


INITIAL_PASSWORD = "Avatar-Test-Password-2026!"


@pytest.fixture
def avatar_user(db_session):
    user = User(
        full_name="Avatar Test User",
        email=f"avatar-{uuid4().hex}@example.com",
        password_hash=hash_password(INITIAL_PASSWORD),
        is_active=True,
    )

    db_session.add(user)
    db_session.flush()

    return user


@pytest.fixture
def avatar_storage_dir(tmp_path, monkeypatch):
    monkeypatch.setattr(
        avatar_storage,
        "AVATAR_STORAGE_DIR",
        tmp_path,
    )
    return tmp_path


def create_png():
    image = Image.new("RGB", (200, 200), (80, 120, 180))
    output = BytesIO()
    image.save(output, format="PNG")
    return output.getvalue()


def get_token(client, user):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": user.email,
            "password": INITIAL_PASSWORD,
        },
    )

    assert response.status_code == 200
    return response.json()["access_token"]


def test_avatar_upload_accepts_valid_image(
    client,
    avatar_user,
    avatar_storage_dir,
):
    token = get_token(client, avatar_user)

    response = client.post(
        "/api/v1/auth/me/avatar",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "avatar.png",
                create_png(),
                "image/png",
            )
        },
    )

    assert response.status_code == 200
    assert response.json()["avatar_url"] == "/api/v1/auth/me/avatar"
    assert len(list(avatar_storage_dir.glob("*.webp"))) == 1


def test_avatar_upload_rejects_invalid_image(
    client,
    avatar_user,
    avatar_storage_dir,
):
    token = get_token(client, avatar_user)

    response = client.post(
        "/api/v1/auth/me/avatar",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "invalid.png",
                b"not-an-image",
                "image/png",
            )
        },
    )

    assert response.status_code == 400
    assert list(avatar_storage_dir.iterdir()) == []


def test_avatar_upload_rejects_file_larger_than_limit(
    client,
    avatar_user,
    avatar_storage_dir,
):
    token = get_token(client, avatar_user)

    oversized_content = b"x" * (
        avatar_storage.MAX_AVATAR_SIZE + 1
    )

    response = client.post(
        "/api/v1/auth/me/avatar",
        headers={"Authorization": f"Bearer {token}"},
        files={
            "file": (
                "large.png",
                oversized_content,
                "image/png",
            )
        },
    )

    assert response.status_code == 400
    assert list(avatar_storage_dir.iterdir()) == []


def test_avatar_upload_requires_authentication(client):
    response = client.post(
        "/api/v1/auth/me/avatar",
        files={
            "file": (
                "avatar.png",
                create_png(),
                "image/png",
            )
        },
    )

    assert response.status_code == 401


def test_avatar_download_returns_webp(
    client,
    avatar_user,
    avatar_storage_dir,
):
    token = get_token(client, avatar_user)
    headers = {"Authorization": f"Bearer {token}"}

    upload_response = client.post(
        "/api/v1/auth/me/avatar",
        headers=headers,
        files={
            "file": (
                "avatar.png",
                create_png(),
                "image/png",
            )
        },
    )

    assert upload_response.status_code == 200

    response = client.get(
        "/api/v1/auth/me/avatar",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/webp"
    assert response.headers["cache-control"] == "private, no-store"
    assert response.headers["x-content-type-options"] == "nosniff"


def test_avatar_download_returns_404_when_missing(
    client,
    avatar_user,
):
    token = get_token(client, avatar_user)

    response = client.get(
        "/api/v1/auth/me/avatar",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 404


def test_avatar_delete_removes_file_and_profile_reference(
    client,
    avatar_user,
    avatar_storage_dir,
):
    token = get_token(client, avatar_user)
    headers = {"Authorization": f"Bearer {token}"}

    upload_response = client.post(
        "/api/v1/auth/me/avatar",
        headers=headers,
        files={
            "file": (
                "avatar.png",
                create_png(),
                "image/png",
            )
        },
    )

    assert upload_response.status_code == 200
    saved_files = list(avatar_storage_dir.glob("*.webp"))
    assert len(saved_files) == 1

    response = client.delete(
        "/api/v1/auth/me/avatar",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["avatar_url"] is None
    assert list(avatar_storage_dir.iterdir()) == []


def test_avatar_delete_without_existing_avatar_is_idempotent(
    client,
    avatar_user,
    avatar_storage_dir,
):
    token = get_token(client, avatar_user)

    response = client.delete(
        "/api/v1/auth/me/avatar",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["avatar_url"] is None
    assert list(avatar_storage_dir.iterdir()) == []
