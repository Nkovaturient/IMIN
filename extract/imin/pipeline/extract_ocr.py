from __future__ import annotations

import logging
import os

from google.api_core.exceptions import GoogleAPIError
from google.auth.exceptions import DefaultCredentialsError
from google.cloud import documentai_v1 as documentai

from imin.pipeline.exceptions import OcrNotConfiguredError, OcrProcessingError
from imin.pipeline.extract_local import PageExtract

logger = logging.getLogger("imin.upload")

PDF_MIME = "application/pdf"
JPEG_MIME = "image/jpeg"
PNG_MIME = "image/png"


def _processor_name() -> str:
    project_id = os.getenv("GCP_PROJECT_ID", "").strip()
    location = os.getenv("GCP_DOCUMENT_AI_LOCATION", "us").strip() or "us"
    processor_id = os.getenv("GCP_DOCUMENT_AI_PROCESSOR_ID", "").strip()
    if not project_id or not processor_id:
        raise OcrNotConfiguredError()
    return f"projects/{project_id}/locations/{location}/processors/{processor_id}"


def _text_from_anchor(document_text: str, anchor: documentai.Document.TextAnchor) -> str:
    if not anchor.text_segments:
        return ""
    parts: list[str] = []
    for segment in anchor.text_segments:
        start = int(segment.start_index) if segment.start_index else 0
        end = int(segment.end_index) if segment.end_index else len(document_text)
        parts.append(document_text[start:end])
    return "".join(parts)


def _page_text(document: documentai.Document, page: documentai.Document.Page) -> str:
    chunks: list[str] = []
    for paragraph in page.paragraphs:
        text = _text_from_anchor(document.text, paragraph.layout.text_anchor).strip()
        if text:
            chunks.append(text)
    if chunks:
        return "\n".join(chunks)

    for block in page.blocks:
        text = _text_from_anchor(document.text, block.layout.text_anchor).strip()
        if text:
            chunks.append(text)
    if chunks:
        return "\n".join(chunks)

    for line in page.lines:
        text = _text_from_anchor(document.text, line.layout.text_anchor).strip()
        if text:
            chunks.append(text)
    return "\n".join(chunks)


def _document_to_pages(document: documentai.Document) -> list[PageExtract]:
    pages: list[PageExtract] = []
    if document.pages:
        for index, page in enumerate(document.pages, start=1):
            text = _page_text(document, page).strip()
            if text:
                pages.append(PageExtract(page=index, text=text))
    elif document.text.strip():
        pages.append(PageExtract(page=1, text=document.text.strip()))
    return pages


def extract_with_document_ai(content: bytes, mime_type: str) -> list[PageExtract]:
    processor = _processor_name()
    try:
        client = documentai.DocumentProcessorServiceClient()
    except DefaultCredentialsError as exc:
        raise OcrNotConfiguredError() from exc

    request = documentai.ProcessRequest(
        name=processor,
        raw_document=documentai.RawDocument(content=content, mime_type=mime_type),
    )

    try:
        result = client.process_document(request=request)
    except GoogleAPIError as exc:
        logger.exception("document_ai_failed mime_type=%s", mime_type)
        raise OcrProcessingError(
            "We couldn't read text from your scan or photo. Try a clearer image or a digital PDF.",
            cause=exc,
        ) from exc

    pages = _document_to_pages(result.document)
    if not pages:
        raise OcrProcessingError(
            "We processed your scan but couldn't find readable policy text. Try a sharper photo or PDF."
        )
    return pages


def extract_scan_pdf(pdf_bytes: bytes) -> list[PageExtract]:
    return extract_with_document_ai(pdf_bytes, PDF_MIME)


def extract_image(image_bytes: bytes, mime_type: str) -> list[PageExtract]:
    if mime_type not in {JPEG_MIME, PNG_MIME}:
        raise OcrProcessingError("Only JPEG and PNG photos are supported.")
    return extract_with_document_ai(image_bytes, mime_type)
