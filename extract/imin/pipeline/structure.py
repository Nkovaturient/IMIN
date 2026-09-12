from __future__ import annotations

import json
import logging
import os
import uuid
from datetime import date

from google import genai
from google.genai import types
from pydantic import ValidationError

from imin.models.policy_decode import PolicyDecode, PolicyIdentity, PolicyType
from imin.pipeline.chapter_templates import PolicyTemplate, get_policy_template
from imin.pipeline.exceptions import GeminiNotConfiguredError, StructuringError
from imin.pipeline.extract_local import PageExtract, format_pages_for_llm
from imin.pipeline.normalize import normalize_llm_payload

logger = logging.getLogger("imin.upload")

DEFAULT_MODEL = "gemini-3.6-flash"


def _get_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise GeminiNotConfiguredError()
    return genai.Client(api_key=api_key)


def _build_prompt(
    policy_type: PolicyType,
    template: PolicyTemplate,
    document_text: str,
    filename: str,
) -> str:
    chapter_spec = [
        {"id": ch.id, "title": ch.title, "clause_keys": ch.clause_keys} for ch in template.chapters
    ]
    return f"""You are structuring an Indian insurance policy document for educational display only.
Do NOT recommend buying, switching, or holding any product. Use plain English a parent could understand.

Policy type: {policy_type.value}
Source filename: {filename}

Chapter template (use these chapter ids/titles and clause keys exactly):
{json.dumps(chapter_spec, indent=2)}

Required clause keys (include every key; use unknown=true when not found in the document):
{json.dumps(template.clause_keys)}

Return ONLY valid JSON matching this PolicyDecode shape:
- identity.id: "upload-<uuid-like>"
- identity.policy_type: "{policy_type.value}"
- identity.insurer, plan_name, uin: extract from document or use "Unknown from document"
- identity.catalog_version: "upload-1"
- identity.source_kind: "uploaded_document"
- identity.source_url: "{filename}"
- identity.retrieved_at: "{date.today().isoformat()}"
- illustrative_note: "Decoded from your uploaded document. Figures are as stated on your schedule, not a catalog illustration."
- chapters: same structure as template
- clauses: dict keyed by clause key; each clause has key, value, decode, classification (covered|excluded|conditional|neutral), citation or null, unknown boolean
- weighing: list of objects with side (gives|withholds|costs), label, field_key — NOT "type"
- calculators: copy these calculator specs exactly:
{json.dumps([c.model_dump() for c in template.calculators], indent=2)}

Citation rules:
- citation.page: integer page number
- citation.span: a SHORT STRING section label such as "Section 2 — Death Benefit" (never an array, never character offsets)
- citation.excerpt: verbatim substring from that page
- If a clause is not in the document, set unknown=true, citation=null, value=null
- Never invent policy numbers or benefits not present in the text

Document text:
{document_text}
"""


def structure_policy_decode(
    policy_type: PolicyType,
    pages: list[PageExtract],
    filename: str,
) -> PolicyDecode:
    template = get_policy_template(policy_type)
    document_text = format_pages_for_llm(pages)
    prompt = _build_prompt(policy_type, template, document_text, filename)

    client = _get_client()
    model = os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL

    try:
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            ),
        )
    except Exception as exc:
        logger.exception(
            "gemini_request_failed filename=%s policy_type=%s model=%s",
            filename,
            policy_type.value,
            model,
        )
        raise StructuringError(
            "We couldn't reach the AI service to read your policy. Please try again in a moment.",
            code="gemini_unavailable",
            hint="If this keeps happening, check your internet connection or try again later.",
            cause=exc,
        ) from exc

    raw_text = response.text
    if not raw_text:
        raise StructuringError(
            "We couldn't extract enough from your PDF to build a walkthrough.",
            code="empty_ai_response",
        )

    try:
        payload = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        logger.exception("gemini_invalid_json filename=%s policy_type=%s", filename, policy_type.value)
        raise StructuringError(
            "We had trouble understanding the structure of your policy document.",
            code="invalid_ai_json",
            cause=exc,
        ) from exc

    payload["identity"]["id"] = f"upload-{uuid.uuid4()}"
    payload["identity"]["source_kind"] = "uploaded_document"
    payload["identity"]["retrieved_at"] = date.today().isoformat()
    payload["identity"]["source_url"] = filename
    payload["calculators"] = [c.model_dump() for c in template.calculators]
    payload["chapters"] = [c.model_dump() for c in template.chapters]

    payload = normalize_llm_payload(payload)

    try:
        decode = PolicyDecode.model_validate(payload)
    except ValidationError as exc:
        logger.error(
            "policy_decode_validation_failed filename=%s policy_type=%s errors=%s",
            filename,
            policy_type.value,
            exc.errors(),
        )
        raise StructuringError(
            "We read your PDF but couldn't organize it cleanly enough for the walkthrough.",
            code="validation_failed",
            hint=(
                "Try the same file again, pick the correct policy type, or use a digital PDF "
                "downloaded directly from your insurer."
            ),
            cause=exc,
        ) from exc

    if decode.identity.policy_type != policy_type:
        decode = decode.model_copy(
            update={
                "identity": PolicyIdentity(
                    **{**decode.identity.model_dump(), "policy_type": policy_type}
                )
            }
        )
    return decode
