from __future__ import annotations

from dataclasses import dataclass

import fitz

from imin.pipeline.exceptions import ScanNotSupportedError

MIN_CHARS_PER_PAGE = 40
MIN_DIGITAL_PAGE_RATIO = 0.5


@dataclass
class InspectionResult:
    page_count: int
    is_digital: bool
    chars_per_page: list[int]


def inspect_pdf(pdf_bytes: bytes) -> InspectionResult:
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    try:
        chars_per_page: list[int] = []
        for page in doc:
            text = page.get_text("text") or ""
            chars_per_page.append(len(text.strip()))

        page_count = len(chars_per_page)
        if page_count == 0:
            raise ScanNotSupportedError("The PDF has no pages.")

        digital_pages = sum(1 for count in chars_per_page if count >= MIN_CHARS_PER_PAGE)
        is_digital = (digital_pages / page_count) >= MIN_DIGITAL_PAGE_RATIO

        if not is_digital:
            raise ScanNotSupportedError()

        return InspectionResult(
            page_count=page_count,
            is_digital=is_digital,
            chars_per_page=chars_per_page,
        )
    finally:
        doc.close()
