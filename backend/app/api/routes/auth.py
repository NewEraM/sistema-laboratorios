
from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
    Response,
)
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import create_access_token, hash_password, verify_password
from app.api.dependencies.authentication import get_current_user
from app.models.user import User
from app.schemas.auth import (
    AuthenticatedUserResponse,
    ChangePasswordRequest,
    LoginRequest,
    TokenResponse,
    UpdateProfileRequest,
)
from app.services.avatar_storage import (
    MAX_AVATAR_SIZE,
    save_avatar,
    load_avatar,
    delete_avatar,
)


router = APIRouter(tags=["Authentication"])


def build_user_response(user: User) -> AuthenticatedUserResponse:
    response = AuthenticatedUserResponse.model_validate(user)

    return response.model_copy(
        update={
            "avatar_url": (
                "/api/v1/auth/me/avatar"
                if user.avatar_key
                else None
            )
        }
    )


@router.post("/login", response_model=TokenResponse)
def login(
    credentials: LoginRequest,
    db: Session = Depends(get_db),
):
    user = db.scalar(
        select(User).where(
            func.lower(User.email) == credentials.email.lower()
        )
    )

    if (
        user is None
        or not user.is_active
        or not verify_password(
            credentials.password,
            user.password_hash,
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        subject=str(user.id),
        session_version=user.session_version,
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


@router.get(
    "/me",
    response_model=AuthenticatedUserResponse,
)
def get_authenticated_user(
    current_user: User = Depends(get_current_user),
):
    return build_user_response(current_user)

@router.post(
    "/me/change-password",
    status_code=status.HTTP_204_NO_CONTENT,
)
def change_authenticated_user_password(
    password_data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    if not verify_password(
        password_data.current_password,
        current_user.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A senha atual esta incorreta.",
        )

    current_user.password_hash = hash_password(password_data.new_password)
    current_user.session_version += 1

    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.patch("/me", response_model=AuthenticatedUserResponse)
def update_authenticated_user(
    profile_data: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.full_name = profile_data.full_name

    db.commit()
    db.refresh(current_user)

    return build_user_response(current_user)

@router.post(
    "/me/avatar",
    response_model=AuthenticatedUserResponse,
)
async def upload_user_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content = await file.read(MAX_AVATAR_SIZE + 1)
    await file.close()

    try:
        new_key = save_avatar(content)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    old_key = current_user.avatar_key

    try:
        current_user.avatar_key = new_key
        db.commit()
        db.refresh(current_user)
    except Exception:
        db.rollback()
        delete_avatar(new_key)
        raise

    if old_key:
        delete_avatar(old_key)

    return build_user_response(current_user)


@router.get("/me/avatar")
def get_user_avatar(
    current_user: User = Depends(get_current_user),
):
    if not current_user.avatar_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuário não possui foto de perfil.",
        )

    content = load_avatar(current_user.avatar_key)

    if content is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Foto de perfil não encontrada.",
        )

    return Response(
        content=content,
        media_type="image/webp",
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.delete(
    "/me/avatar",
    response_model=AuthenticatedUserResponse,
)
def remove_user_avatar(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    old_key = current_user.avatar_key

    if not old_key:
        return build_user_response(current_user)

    current_user.avatar_key = None
    db.commit()
    db.refresh(current_user)

    delete_avatar(old_key)

    return build_user_response(current_user)
