from __future__ import annotations

from imin.models.policy_decode import PolicyDecode, PolicyType
from imin.pipeline.exceptions import InvalidUploadError, ScanNotSupportedError
from imin.pipeline.extract_local import extract_digital_pdf
from imin.pipeline.extract_ocr import JPEG_MIME, PNG_MIME, extract_image, extract_scan_pdf
from imin.pipeline.inspect import inspect_pdf
from imin.pipeline.structure import structure_policy_decode
from imin.pipeline.validate import validate_citations

MAX_UPLOAD_BYTES = 15 * 1024 * 1024
PDF_EXTENSIONS = {".pdf"}
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png"}
IMAGE_MIME_TYPES = {JPEG_MIME, PNG_MIME}


def _extension(filename: str) -> str:
    dot = filename.rfind(".")
    if dot == -1:
        return ""
    return filename[dot:].lower()


def _resolve_image_mime(filename: str, content_type: str | None) -> str:
    if content_type in IMAGE_MIME_TYPES:
        return content_type
    ext = _extension(filename)
    if ext in {".jpg", ".jpeg"}:
        return JPEG_MIME
    if ext == ".png":
        return PNG_MIME
    raise InvalidUploadError("Only JPEG and PNG photos are supported.")


def _has_extractable_text(pages: list) -> bool:
    return any(page.text.strip() for page in pages)


def decode_upload(
    file_bytes: bytes,
    policy_type: PolicyType,
    filename: str,
    content_type: str | None = None,
) -> PolicyDecode:
    if len(file_bytes) == 0:
        raise InvalidUploadError("The uploaded file is empty.")
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise InvalidUploadError("The uploaded file exceeds the 15 MB limit.")

    ext = _extension(filename)
    is_image = ext in IMAGE_EXTENSIONS or content_type in IMAGE_MIME_TYPES
    is_pdf = ext in PDF_EXTENSIONS or content_type in {None, "application/pdf", "application/octet-stream"}

    if is_image:
        mime_type = _resolve_image_mime(filename, content_type)
        pages = extract_image(file_bytes, mime_type)
    elif is_pdf or ext == "":
        inspection = inspect_pdf(file_bytes)
        pages = (
            extract_digital_pdf(file_bytes)
            if inspection.is_digital
            else extract_scan_pdf(file_bytes)
        )
    else:
        raise InvalidUploadError(
            "Upload a digital or scanned PDF, or a JPEG/PNG photo of your policy pages."
        )

    if not _has_extractable_text(pages):
        raise ScanNotSupportedError()

    decode = structure_policy_decode(policy_type, pages, filename)
    return validate_citations(decode, pages)
