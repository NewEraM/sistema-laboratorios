from datetime import timedelta

import jwt

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def main() -> None:
    # Test Argon2id password hashing.
    password = "LabControl-Test-Password-2026!"

    hashed_password = hash_password(password)

    assert hashed_password.startswith("$argon2id$")
    assert verify_password(password, hashed_password)
    assert not verify_password("Wrong-Password", hashed_password)

    print("[OK] Argon2id password hashing.")
    print("[OK] Correct password accepted.")
    print("[OK] Incorrect password rejected.")

    # Test JWT generation with session version.
    token = create_access_token(
        subject="test-user-123",
        session_version=0,
    )

    payload = decode_access_token(token)

    assert payload["sub"] == "test-user-123"
    assert payload["type"] == "access"
    assert payload["sv"] == 0

    print("[OK] JWT generated and validated.")
    print("[OK] Session version claim validated.")

    # Test invalid signature rejection.
    token_parts = token.split(".")
    tampered_token = (
        f"{token_parts[0]}.{token_parts[1]}.invalidsignature"
    )

    try:
        decode_access_token(tampered_token)
        raise AssertionError("Invalid JWT was accepted.")
    except jwt.InvalidTokenError:
        print("[OK] Invalid JWT rejected.")

    # Test expired JWT rejection.
    expired_token = create_access_token(
        subject="test-user-123",
        session_version=0,
        expires_delta=timedelta(seconds=-1),
    )

    try:
        decode_access_token(expired_token)
        raise AssertionError("Expired JWT was accepted.")
    except jwt.ExpiredSignatureError:
        print("[OK] Expired JWT rejected.")

    print("\nAll security tests passed.")


if __name__ == "__main__":
    main()