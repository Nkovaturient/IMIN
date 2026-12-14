from __future__ import annotations


class ScanNotSupportedError(Exception):
    """Raised when no readable text could be extracted from the upload."""

    def __init__(self, message: str | None = None) -> None:
        super().__init__(
            message
            or (
                "We couldn't read enough text from this document. "
                "Try a clearer photo, a scanned PDF, or a digital PDF from your insurer."
            )
        )


class OcrNotConfiguredError(Exception):
    """Raised when a scan/image upload needs Document AI but GCP is not configured."""

    def __init__(self) -> None:
        super().__init__(
            "Scan and photo uploads need Google Document AI on the server "
            "(GCP_PROJECT_ID, GCP_DOCUMENT_AI_PROCESSOR_ID, GOOGLE_APPLICATION_CREDENTIALS). "
            "Try a digital PDF from your insurer email or portal for now."
        )


class OcrProcessingError(Exception):
    """Raised when Document AI fails or returns unusable text."""

    def __init__(self, message: str, *, cause: Exception | None = None) -> None:
        super().__init__(message)
        self.user_message = message
        self.cause = cause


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
