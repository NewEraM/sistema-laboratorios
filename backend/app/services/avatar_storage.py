
import re
import uuid
import warnings
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError


MAX_AVATAR_SIZE = 5 * 1024 * 1024
AVATAR_DIMENSIONS = (512, 512)

AVATAR_STORAGE_DIR = (
    Path(__file__).resolve().parents[2]
    / "storage"
    / "avatars"
)


def process_avatar(content: bytes) -> bytes:
    """Validate and normalize an uploaded profile image."""

    if not content:
        raise ValueError("O arquivo está vazio.")

    if len(content) > MAX_AVATAR_SIZE:
        raise ValueError("A imagem deve ter no máximo 5 MB.")

    try:
        with warnings.catch_warnings():
            warnings.simplefilter(
                "error",
                Image.DecompressionBombWarning,
            )

            with Image.open(BytesIO(content)) as source:
                if source.format not in {"JPEG", "PNG", "WEBP"}:
                    raise ValueError(
                        "Formato inválido. Utilize JPEG, PNG ou WebP."
                    )

                if getattr(source, "n_frames", 1) != 1:
                    raise ValueError(
                        "Imagens animadas não são permitidas."
                    )

                source.load()

                image = ImageOps.exif_transpose(source)

                image.thumbnail(
                    AVATAR_DIMENSIONS,
                    Image.Resampling.LANCZOS,
                )

                has_alpha = (
                    "A" in image.getbands()
                    or "transparency" in image.info
                )

                normalized = image.convert(
                    "RGBA" if has_alpha else "RGB"
                )

                output = BytesIO()

                normalized.save(
                    output,
                    format="WEBP",
                    quality=85,
                    method=6,
                )

                return output.getvalue()

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
    ) as exc:
        raise ValueError(
            "Não foi possível validar a imagem enviada."
        ) from exc


def save_avatar(content: bytes) -> str:
    """Save a normalized avatar and return its private storage key."""

    processed = process_avatar(content)

    AVATAR_STORAGE_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    key = f"{uuid.uuid4().hex}.webp"
    destination = AVATAR_STORAGE_DIR / key
    temporary = AVATAR_STORAGE_DIR / f".{uuid.uuid4().hex}.tmp"

    try:
        temporary.write_bytes(processed)
        temporary.replace(destination)
    finally:
        temporary.unlink(missing_ok=True)

    return key


def load_avatar(key: str) -> bytes | None:
    """Load an avatar without allowing arbitrary filesystem paths."""

    if not re.fullmatch(r"[0-9a-f]{32}\.webp", key):
        return None

    path = AVATAR_STORAGE_DIR / key

    if not path.is_file():
        return None

    return path.read_bytes()


def delete_avatar(key: str | None) -> None:
    """Delete an avatar using its validated storage key."""

    if not key or not re.fullmatch(r"[0-9a-f]{32}\.webp", key):
        return

    path = AVATAR_STORAGE_DIR / key
    path.unlink(missing_ok=True)
