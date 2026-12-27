from datetime import UTC, datetime, timedelta

import jwt
import pytest

from app.core.config import settings
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_hash_password_generates_argon2id_hash():
    password = "LabControl-Test-Password-2026!"

    hashed = hash_password(password)

    assert hashed.startswith("$argon2id$")
    assert hashed != password
    assert verify_password(password, hashed)


def test_verify_password_rejects_incorrect_password():
    hashed = hash_password("Correct-Test-Password-2026!")

    assert not verify_password("Incorrect-Test-Password", hashed)


@pytest.mark.parametrize(
    ("plain_password", "hashed_password"),
    [
        ("", "invalid-hash"),
        ("some-password", ""),
    ],
)
def test_verify_password_returns_false_for_empty_values(
    plain_password,
    hashed_password,
):
    assert verify_password(plain_password, hashed_password) is False


def test_hash_password_rejects_empty_password():
    with pytest.raises(ValueError, match="Password cannot be empty."):
        hash_password("")


def test_create_and_decode_access_token():
    token = create_access_token(
        subject="user-123",
        session_version=4,
    )

    payload = decode_access_token(token)

    assert payload["sub"] == "user-123"
    assert payload["sv"] == 4
    assert payload["type"] == "access"
    assert payload["exp"] > payload["iat"]


def test_create_access_token_rejects_empty_subject():
    with pytest.raises(ValueError, match="Token subject cannot be empty."):
        create_access_token(
            subject="",
            session_version=0,
        )


def test_create_access_token_rejects_negative_session_version():
    with pytest.raises(ValueError, match="Session version cannot be negative."):
        create_access_token(
            subject="user-123",
            session_version=-1,
        )


def test_decode_access_token_rejects_expired_token():
    token = create_access_token(
        subject="user-123",
        session_version=4,
        expires_delta=timedelta(seconds=-1),
    )

    with pytest.raises(jwt.ExpiredSignatureError):
        decode_access_token(token)


def test_decode_access_token_rejects_invalid_signature():
    now = datetime.now(UTC)

    payload = {
        "sub": "user-123",
        "sv": 4,
        "iat": now,
        "exp": now + timedelta(minutes=5),
        "type": "access",
    }

    token = jwt.encode(
        payload,
        "incorrect-test-secret-for-testing-only",
        algorithm=settings.JWT_ALGORITHM,
    )

    with pytest.raises(jwt.InvalidSignatureError):
        decode_access_token(token)


def test_decode_access_token_rejects_invalid_token_type():
    now = datetime.now(UTC)

    payload = {
        "sub": "user-123",
        "sv": 4,
        "iat": now,
        "exp": now + timedelta(minutes=5),
        "type": "refresh",
    }

    token = jwt.encode(
        payload,
        settings.JWT_SECRET_KEY.get_secret_value(),
        algorithm=settings.JWT_ALGORITHM,
    )

    with pytest.raises(jwt.InvalidTokenError, match="Invalid token type."):
        decode_access_token(token)


def test_decode_access_token_requires_session_version_claim():
    now = datetime.now(UTC)

    payload = {
        "sub": "user-123",
        "iat": now,
        "exp": now + timedelta(minutes=5),
        "type": "access",
    }

    token = jwt.encode(
        payload,
        settings.JWT_SECRET_KEY.get_secret_value(),
        algorithm=settings.JWT_ALGORITHM,
    )

    with pytest.raises(jwt.MissingRequiredClaimError):
        decode_access_token(token)
