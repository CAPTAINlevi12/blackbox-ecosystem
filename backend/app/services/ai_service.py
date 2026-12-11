from __future__ import annotations

import logging
import time
from typing import Callable, TypeVar

from google import genai
from google.genai import types
from pydantic import BaseModel

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)
T = TypeVar("T", bound=BaseModel)


class AIService:
    """Reusable, module-agnostic Gemini API client with structured JSON output and fallback."""

    def __init__(self, settings: Settings | None = None) -> None:
        self._settings = settings or get_settings()
        self._client: genai.Client | None = None

    @property
    def model_name(self) -> str:
        return self._settings.gemini_model

    @property
    def is_configured(self) -> bool:
        key = (self._settings.gemini_api_key or "").strip()
        return bool(key)

    def _get_client(self) -> genai.Client:
        if not self.is_configured:
            raise RuntimeError("GEMINI_API_KEY is not configured")
        if self._client is None:
            self._client = genai.Client(api_key=self._settings.gemini_api_key.strip())
        return self._client

    def generate_text(
        self,
        *,
        system_instruction: str,
        prompt: str,
        fallback_text: str,
        temperature: float = 0.4,
        max_retries: int = 2,
    ) -> tuple[str, bool]:
        """Generate plain text with retries and deterministic fallback.

        Returns `(text, used_fallback)`.
        """
        if not self.is_configured:
            return fallback_text, True

        client = self._get_client()
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
        )

        for attempt in range(max_retries + 1):
            try:
                response = client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                    config=config,
                )
                text = (response.text or "").strip()
                if text:
                    return text, False
            except Exception as exc:  # pragma: no cover - network/API error path
                logger.warning("Gemini text generation failed (attempt %s): %s", attempt + 1, exc)
                if attempt < max_retries:
                    time.sleep(0.4 * (2**attempt))

        return fallback_text, True

    def generate_structured(
        self,
        *,
        system_instruction: str,
        prompt: str,
        response_schema: type[T],
        fallback_factory: Callable[[], T],
        temperature: float = 0.3,
        max_retries: int = 2,
    ) -> tuple[T, bool]:
        """Generate a validated Pydantic object from Gemini JSON mode with fallback.

        Returns `(model_instance, used_fallback)`.
        """
        if not self.is_configured:
            return fallback_factory(), True

        client = self._get_client()
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
            response_mime_type="application/json",
            response_schema=response_schema,
        )

        for attempt in range(max_retries + 1):
            try:
                response = client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                    config=config,
                )
                if response.parsed is not None and isinstance(response.parsed, response_schema):
                    return response.parsed, False
                raw = (response.text or "").strip()
                if raw:
                    return response_schema.model_validate_json(raw), False
            except Exception as exc:  # pragma: no cover - network/API error path
                logger.warning(
                    "Gemini structured generation failed (attempt %s): %s", attempt + 1, exc
                )
                if attempt < max_retries:
                    time.sleep(0.4 * (2**attempt))

        return fallback_factory(), True

    def analyze_image_structured(
        self,
        *,
        system_instruction: str,
        prompt: str,
        image_bytes: bytes,
        mime_type: str,
        response_schema: type[T],
        fallback_factory: Callable[[], T],
        temperature: float = 0.3,
    ) -> tuple[T, bool]:
        """Run multimodal Gemini vision analysis returning a validated Pydantic schema."""
        if not self.is_configured:
            return fallback_factory(), True

        client = self._get_client()
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
            response_mime_type="application/json",
            response_schema=response_schema,
        )
        image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

        try:
            response = client.models.generate_content(
                model=self.model_name,
                contents=[prompt, image_part],
                config=config,
            )
            if response.parsed is not None and isinstance(response.parsed, response_schema):
                return response.parsed, False
            raw = (response.text or "").strip()
            if raw:
                return response_schema.model_validate_json(raw), False
        except Exception as exc:  # pragma: no cover - network/API error path
            logger.warning("Gemini multimodal generation failed: %s", exc)

        return fallback_factory(), True


def get_ai_service() -> AIService:
    """FastAPI dependency returning a configured AIService instance."""
    return AIService()
