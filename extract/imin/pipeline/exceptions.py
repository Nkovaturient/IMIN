from __future__ import annotations


class ScanNotSupportedError(Exception):
    """Raised when a PDF appears to be a scan/image without extractable text."""

    def __init__(self, message: str | None = None) -> None:
        super().__init__(
            message
            or (
                "This looks like a scan or photo PDF without extractable text. "
                "OCR support is coming — try a digital PDF from your insurer email or portal."
            )
        )


class GeminiNotConfiguredError(Exception):
    """Raised when GEMINI_API_KEY is not set."""

    def __init__(self) -> None:
        super().__init__("GEMINI_API_KEY is not configured. Upload decode requires a Gemini API key.")


class InvalidUploadError(Exception):
    """Raised for invalid upload payloads."""

    def __init__(self, message: str) -> None:
        super().__init__(message)


class StructuringError(Exception):
    """Raised when Gemini output cannot be turned into a valid PolicyDecode."""

    def __init__(
        self,
        message: str,
        *,
        code: str = "structuring_failed",
        hint: str | None = None,
        cause: Exception | None = None,
    ) -> None:
        super().__init__(message)
        self.user_message = message
        self.code = code
        self.hint = hint or (
            "Try a digital PDF from your insurer email or portal, and confirm you picked "
            "the right policy type (Health, Term, Life, or Savings)."
        )
        self.cause = cause
