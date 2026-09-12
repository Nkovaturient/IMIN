from __future__ import annotations

import re

from imin.models.policy_decode import GroundedField, PolicyDecode
from imin.pipeline.extract_local import PageExtract


def _normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def _page_text(pages: list[PageExtract], page_number: int) -> str:
    for page in pages:
        if page.page == page_number:
            parts = [page.text, *page.tables]
            return _normalize("\n".join(parts))
    return ""


def validate_citations(decode: PolicyDecode, pages: list[PageExtract]) -> PolicyDecode:
    updated_clauses: dict[str, GroundedField] = {}
    for key, clause in decode.clauses.items():
        if clause.unknown or clause.citation is None:
            updated_clauses[key] = clause
            continue

        page_text = _page_text(pages, clause.citation.page)
        excerpt = _normalize(clause.citation.excerpt)
        if excerpt and excerpt in page_text:
            updated_clauses[key] = clause
            continue

        updated_clauses[key] = GroundedField(
            key=clause.key,
            value=clause.value,
            decode=clause.decode,
            classification=clause.classification,
            citation=None,
            unknown=True,
        )

    return decode.model_copy(update={"clauses": updated_clauses})
