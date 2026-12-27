from io import BytesIO
import re

import pytest
from PIL import Image

from app.services import avatar_storage


def create_image_bytes(
    image_format="PNG",
    size=(1024, 768),
    color=(90, 120, 150),
):
    image = Image.new("RGB", size, color)
    output = BytesIO()
    image.save(output, format=image_format)
    return output.getvalue()


@pytest.mark.parametrize("image_format", ["JPEG", "PNG", "WEBP"])
def test_process_avatar_accepts_supported_formats(image_format):
    content = create_image_bytes(image_format)
    processed = avatar_storage.process_avatar(content)

    with Image.open(BytesIO(processed)) as image:
        assert image.format == "WEBP"
        assert image.width <= 512
        assert image.height <= 512


def test_process_avatar_rejects_empty_file():
    with pytest.raises(ValueError):
        avatar_storage.process_avatar(b"")


def test_process_avatar_rejects_file_larger_than_limit():
    content = b"x" * (avatar_storage.MAX_AVATAR_SIZE + 1)

    with pytest.raises(ValueError):
        avatar_storage.process_avatar(content)


def test_process_avatar_rejects_unsupported_format():
    content = create_image_bytes("GIF")

    with pytest.raises(ValueError):
        avatar_storage.process_avatar(content)


def test_process_avatar_rejects_invalid_image_content():
    with pytest.raises(ValueError):
        avatar_storage.process_avatar(b"not-a-valid-image")


def test_process_avatar_rejects_animated_webp():
    first = Image.new("RGB", (100, 100), "red")
    second = Image.new("RGB", (100, 100), "blue")
    output = BytesIO()

    try:
        first.save(
            output,
            format="WEBP",
            save_all=True,
            append_images=[second],
            duration=100,
            loop=0,
        )
    except (OSError, ValueError, RuntimeError) as exc:
        pytest.skip(f"Animated WebP encoding unavailable: {exc}")

    content = output.getvalue()

    try:
        with Image.open(BytesIO(content)) as generated:
            frame_count = getattr(generated, "n_frames", 1)
    except (OSError, ValueError) as exc:
        pytest.skip(f"Animated WebP decoding unavailable: {exc}")

    if frame_count < 2:
        pytest.skip("Animated WebP is unavailable.")

    with pytest.raises(ValueError, match="Imagens animadas"):
        avatar_storage.process_avatar(content)


def test_save_load_and_delete_avatar(tmp_path, monkeypatch):
    monkeypatch.setattr(
        avatar_storage,
        "AVATAR_STORAGE_DIR",
        tmp_path,
    )

    content = create_image_bytes("PNG")
    key = avatar_storage.save_avatar(content)

    assert re.fullmatch(r"[0-9a-f]{32}\.webp", key)
    assert (tmp_path / key).is_file()

    loaded = avatar_storage.load_avatar(key)

    assert loaded is not None

    with Image.open(BytesIO(loaded)) as image:
        assert image.format == "WEBP"

    avatar_storage.delete_avatar(key)

    assert not (tmp_path / key).exists()
    assert avatar_storage.load_avatar(key) is None


def test_load_avatar_rejects_invalid_storage_key(tmp_path, monkeypatch):
    monkeypatch.setattr(
        avatar_storage,
        "AVATAR_STORAGE_DIR",
        tmp_path,
    )

    assert avatar_storage.load_avatar("../outside.webp") is None
    assert avatar_storage.load_avatar("invalid.webp") is None


def test_delete_avatar_ignores_invalid_storage_key(tmp_path, monkeypatch):
    monkeypatch.setattr(
        avatar_storage,
        "AVATAR_STORAGE_DIR",
        tmp_path,
    )

    avatar_storage.delete_avatar("../outside.webp")
    avatar_storage.delete_avatar(None)

    assert list(tmp_path.iterdir()) == []


def test_load_avatar_returns_none_when_file_does_not_exist(
    tmp_path,
    monkeypatch,
):
    monkeypatch.setattr(
        avatar_storage,
        "AVATAR_STORAGE_DIR",
        tmp_path,
    )

    assert avatar_storage.load_avatar("a" * 32 + ".webp") is None
