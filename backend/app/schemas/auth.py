
from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
    model_validator,
)
from uuid import UUID


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AuthenticatedUserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    email: EmailStr
    is_active: bool
    is_platform_admin: bool
    email_verified: bool
    avatar_url: str | None = None

class UpdateProfileRequest(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=150,
    )

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value: str) -> str:
        value = " ".join(value.split())

        if len(value) < 2:
            raise ValueError("O nome deve ter pelo menos 2 caracteres.")

        return value

class ChangePasswordRequest(BaseModel):
    current_password: str = Field(
        min_length=1,
        max_length=128,
    )
    new_password: str = Field(
        min_length=12,
        max_length=128,
    )
    confirm_password: str = Field(
        min_length=12,
        max_length=128,
    )

    @model_validator(mode="after")
    def validate_password_confirmation(self):
        if self.new_password != self.confirm_password:
            raise ValueError("As novas senhas não coincidem.")

        if self.current_password == self.new_password:
            raise ValueError("A nova senha deve ser diferente da atual.")

        return self
