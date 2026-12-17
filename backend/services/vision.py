import base64
import binascii
import os
from typing import Any, Dict, List, Literal, Optional, Tuple

from google import genai
from pydantic import BaseModel

MODEL_NAME = "gemini-3.5-flash-lite"
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB decoded cap
ALLOWED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp"}


class RoofAnalysisSchema(BaseModel):
    """Structured schema for Gemini vision output (bounds clamped in Python)."""

    usable_percent: float
    obstacles: List[str]
    shadow_risk: Literal["Low", "Medium", "High"]


def get_gemini_api_key() -> Optional[str]:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key or key == "your_key_here":
        return None
    return key


def is_vision_ready() -> bool:
    return bool(get_gemini_api_key())


def fallback_roof_response(source: str) -> Dict[str, Any]:
    return {
        "usable_percent": 78,
        "obstacles": ["Parapet Wall", "Water Tank"],
        "shadow_risk": "Low",
        "source": source,
    }


def detect_image_mime(
    raw_bytes: bytes, declared_mime: Optional[str] = None
) -> Optional[str]:
    """Validate and return an allowed image MIME type from magic bytes or declared MIME."""
    if raw_bytes.startswith(b"\x89PNG\r\n\x1a\n"):
        detected = "image/png"
    elif raw_bytes.startswith(b"\xff\xd8\xff"):
        detected = "image/jpeg"
    elif raw_bytes[:4] == b"RIFF" and raw_bytes[8:12] == b"WEBP":
        detected = "image/webp"
    else:
        detected = None

    if detected:
        if declared_mime and declared_mime.lower() not in ALLOWED_IMAGE_MIMES:
            return None
        return detected

    if declared_mime and declared_mime.lower() in ALLOWED_IMAGE_MIMES:
        return declared_mime.lower()
    return None


def decode_base64_image(image_base64: str) -> Optional[Tuple[bytes, str]]:
    """Decode raw base64 or data URL into (bytes, mime_type), rejecting invalid/oversized payloads."""
    payload = image_base64.strip()
    if not payload:
        return None

    declared_mime: Optional[str] = None
    if payload.startswith("data:"):
        header, sep, b64_part = payload.partition(",")
        if not sep or ";base64" not in header.lower():
            return None
        mime_candidate = header[5:].split(";", 1)[0].strip().lower()
        if mime_candidate not in ALLOWED_IMAGE_MIMES:
            return None
        declared_mime = mime_candidate
        payload = b64_part.strip()

    compact = "".join(payload.split())
    if not compact:
        return None

    try:
        decoded = base64.b64decode(compact, validate=True)
    except (binascii.Error, ValueError):
        return None

    if not decoded or len(decoded) > MAX_IMAGE_BYTES:
        return None

    mime_type = detect_image_mime(decoded, declared_mime)
    if not mime_type:
        return None

    return decoded, mime_type


def _extract_interaction_text(interaction: Any) -> Optional[str]:
    text = getattr(interaction, "output_text", None)
    if isinstance(text, str) and text.strip():
        return text

    outputs = getattr(interaction, "outputs", None) or []
    for item in outputs:
        candidate = getattr(item, "text", None)
        if isinstance(candidate, str) and candidate.strip():
            return candidate
    return None


def analyze_roof_image_bytes(
    image_bytes: bytes,
    mime_type: Optional[str],
    lat: Optional[float] = None,
    lng: Optional[float] = None,
) -> Dict[str, Any]:
    """Analyze validated rooftop image bytes via Gemini Interactions API with safe fallback."""
    if not image_bytes or len(image_bytes) > MAX_IMAGE_BYTES:
        return fallback_roof_response("mock_fallback")

    resolved_mime = detect_image_mime(image_bytes, mime_type)
    if not resolved_mime:
        return fallback_roof_response("mock_fallback")

    api_key = get_gemini_api_key()
    if not api_key:
        return fallback_roof_response("mock_fallback")

    b64_image = base64.b64encode(image_bytes).decode("ascii")
    location_hint = (
        f" Coordinates: lat={lat}, lng={lng}."
        if lat is not None and lng is not None
        else ""
    )
    prompt = (
        "Analyze this rooftop image for solar panel installation in Jaipur, India."
        f"{location_hint} Estimate the usable roof percentage (10 to 100), list visible "
        "obstacles (e.g., Water Tank, Parapet Wall, HVAC Unit, Tree Shade, Staircase Room), "
        "and classify overall shadow_risk as Low, Medium, or High."
    )

    try:
        client = genai.Client(api_key=api_key)
        interaction = client.interactions.create(
            model=MODEL_NAME,
            store=False,
            input=[
                {"type": "text", "text": prompt},
                {"type": "image", "data": b64_image, "mime_type": resolved_mime},
            ],
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": RoofAnalysisSchema.model_json_schema(),
            },
        )
        raw_text = _extract_interaction_text(interaction)
        if not raw_text:
            return fallback_roof_response("safety_fallback")

        parsed = RoofAnalysisSchema.model_validate_json(raw_text)
        clamped_percent = round(max(10.0, min(100.0, float(parsed.usable_percent))), 1)
        obstacles = [item.strip() for item in parsed.obstacles if item.strip()]

        return {
            "usable_percent": clamped_percent,
            "obstacles": obstacles,
            "shadow_risk": parsed.shadow_risk,
            "source": "gemini_vision",
        }
    except Exception:
        return fallback_roof_response("safety_fallback")


def analyze_roof_base64(
    image_base64: Optional[str],
    lat: Optional[float] = None,
    lng: Optional[float] = None,
) -> Dict[str, Any]:
    """Decode base64/data-URL image and run rooftop vision analysis with safe fallback."""
    if not image_base64:
        return fallback_roof_response("mock_fallback")

    decoded = decode_base64_image(image_base64)
    if decoded is None:
        return fallback_roof_response("mock_fallback")

    image_bytes, mime_type = decoded
    return analyze_roof_image_bytes(
        image_bytes=image_bytes,
        mime_type=mime_type,
        lat=lat,
        lng=lng,
    )
