from __future__ import annotations

from imin.models.policy_decode import PolicyDecode, PolicyType
from imin.pipeline.exceptions import InvalidUploadError, ScanNotSupportedError
from imin.pipeline.extract_local import extract_digital_pdf
from imin.pipeline.inspect import inspect_pdf
from imin.pipeline.structure import structure_policy_decode
from imin.pipeline.validate import validate_citations

MAX_UPLOAD_BYTES = 15 * 1024 * 1024


def decode_upload(pdf_bytes: bytes, policy_type: PolicyType, filename: str) -> PolicyDecode:
    if len(pdf_bytes) == 0:
        raise InvalidUploadError("The uploaded file is empty.")
    if len(pdf_bytes) > MAX_UPLOAD_BYTES:
        raise InvalidUploadError("The uploaded file exceeds the 15 MB limit.")

    if not filename.lower().endswith(".pdf"):
        raise InvalidUploadError("Only PDF uploads are supported in this slice.")

    inspect_pdf(pdf_bytes)
    pages = extract_digital_pdf(pdf_bytes)
    if not pages:
        raise ScanNotSupportedError()

    decode = structure_policy_decode(policy_type, pages, filename)
    return validate_citations(decode, pages)
