from __future__ import annotations

from imin.pipeline.exceptions import ScanNotSupportedError
from imin.pipeline.extract_local import PageExtract


def extract_scan_pdf(_pdf_bytes: bytes) -> list[PageExtract]:
    """Document AI OCR placeholder — swap implementation when GCP credentials are ready."""
    raise ScanNotSupportedError()
