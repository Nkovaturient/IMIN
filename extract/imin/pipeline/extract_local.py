from __future__ import annotations

from dataclasses import dataclass, field
from io import BytesIO

import fitz
import pdfplumber
from pymupdf4llm import to_markdown


@dataclass
class PageExtract:
    page: int
    text: str
    tables: list[str] = field(default_factory=list)


def extract_digital_pdf(pdf_bytes: bytes) -> list[PageExtract]:
    pages: list[PageExtract] = []

    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    try:
        markdown = to_markdown(doc)
        if markdown.strip():
            pages.append(PageExtract(page=1, text=markdown))

        for index, page in enumerate(doc, start=1):
            text = page.get_text("text") or ""
            if not text.strip():
                continue
            existing = next((p for p in pages if p.page == index), None)
            if existing:
                if len(text) > len(existing.text):
                    existing.text = text
            else:
                pages.append(PageExtract(page=index, text=text))
    finally:
        doc.close()

    with pdfplumber.open(BytesIO(pdf_bytes)) as pdf:
        for index, page in enumerate(pdf.pages, start=1):
            table_texts: list[str] = []
            for table in page.extract_tables() or []:
                rows = [" | ".join(cell or "" for cell in row) for row in table]
                if rows:
                    table_texts.append("\n".join(rows))
            if not table_texts:
                continue
            target = next((p for p in pages if p.page == index), None)
            if target:
                target.tables.extend(table_texts)
            else:
                pages.append(PageExtract(page=index, text="", tables=table_texts))

    pages.sort(key=lambda item: item.page)
    return pages


def format_pages_for_llm(pages: list[PageExtract], max_chars: int = 120_000) -> str:
    chunks: list[str] = []
    total = 0
    for page in pages:
        block_parts = [f"--- PAGE {page.page} ---", page.text.strip()]
        for table_index, table in enumerate(page.tables, start=1):
            block_parts.append(f"[TABLE {table_index} on page {page.page}]")
            block_parts.append(table.strip())
        block = "\n".join(part for part in block_parts if part)
        if total + len(block) > max_chars:
            block = block[: max_chars - total]
            chunks.append(block)
            break
        chunks.append(block)
        total += len(block)
    return "\n\n".join(chunks)
