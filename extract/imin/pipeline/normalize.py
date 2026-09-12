from __future__ import annotations

from typing import Any


def _stringify_span(span: Any) -> str:
    if span is None:
        return "Document excerpt"
    if isinstance(span, str):
        text = span.strip()
        return text or "Document excerpt"
    if isinstance(span, (list, tuple)) and len(span) >= 2:
        start, end = span[0], span[1]
        return f"Document excerpt (chars {start}-{end})"
    if isinstance(span, (list, tuple)) and len(span) == 1:
        return f"Document excerpt (char {span[0]})"
    return str(span)


def _normalize_citation(citation: Any) -> dict[str, Any] | None:
    if citation is None:
        return None
    if not isinstance(citation, dict):
        return None

    page = citation.get("page", 1)
    try:
        page_number = int(page)
    except (TypeError, ValueError):
        page_number = 1

    excerpt = citation.get("excerpt")
    if excerpt is not None and not isinstance(excerpt, str):
        excerpt = str(excerpt)

    span = citation.get("span")
    if span is None and isinstance(citation.get("section"), str):
        span = citation["section"]
    if span is None and isinstance(citation.get("title"), str):
        span = citation["title"]

    return {
        "page": page_number,
        "span": _stringify_span(span),
        "excerpt": excerpt or "",
    }


def _normalize_clause(clause: Any) -> dict[str, Any]:
    if not isinstance(clause, dict):
        return {
            "key": "unknown",
            "value": None,
            "decode": "Could not parse this clause from the document.",
            "classification": "neutral",
            "citation": None,
            "unknown": True,
        }

    classification = str(clause.get("classification", "neutral")).lower()
    if classification not in {"covered", "excluded", "conditional", "neutral"}:
        classification = "neutral"

    citation = _normalize_citation(clause.get("citation"))
    unknown = bool(clause.get("unknown", False))
    if unknown:
        citation = None

    return {
        "key": str(clause.get("key", "unknown")),
        "value": clause.get("value"),
        "decode": str(clause.get("decode") or "See your policy document for this detail."),
        "classification": classification,
        "citation": citation,
        "unknown": unknown,
    }


def _normalize_weighing(rows: Any) -> list[dict[str, Any]]:
    if not isinstance(rows, list):
        return []

    normalized: list[dict[str, Any]] = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        side = row.get("side") or row.get("type")
        if side not in {"gives", "withholds", "costs"}:
            continue
        normalized.append(
            {
                "side": side,
                "label": str(row.get("label") or "Policy detail"),
                "field_key": str(row.get("field_key") or ""),
            }
        )
    return normalized


def normalize_llm_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """Coerce common Gemini JSON quirks before Pydantic validation."""
    result = dict(payload)

    clauses = result.get("clauses")
    if isinstance(clauses, dict):
        result["clauses"] = {
            key: _normalize_clause({**value, "key": key} if isinstance(value, dict) else value)
            for key, value in clauses.items()
        }

    result["weighing"] = _normalize_weighing(result.get("weighing"))

    note = result.get("illustrative_note")
    if not isinstance(note, str) or not note.strip():
        result["illustrative_note"] = (
            "Decoded from your uploaded document. Figures are as stated on your schedule, "
            "not a catalog illustration."
        )

    identity = result.get("identity")
    if isinstance(identity, dict):
        for field in ("insurer", "plan_name", "source_url"):
            if not identity.get(field):
                identity[field] = "Unknown from document"

    return result
