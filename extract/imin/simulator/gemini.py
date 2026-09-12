from __future__ import annotations

import json
import logging
import os

from google import genai
from google.genai import types
from pydantic import ValidationError

from imin.models.claim_simulator import (
    ClaimClauseRef,
    ClaimSimulatorResponse,
    ClaimVerdict,
)
from imin.models.policy_decode import PolicyDecode
from imin.pipeline.exceptions import GeminiNotConfiguredError
from imin.pipeline.structure import DEFAULT_MODEL, _get_client

logger = logging.getLogger("imin.simulator")


def _clause_bundle(decode: PolicyDecode, max_clauses: int = 24) -> list[dict]:
    items: list[dict] = []
    for key, clause in decode.clauses.items():
        if clause.unknown:
            continue
        items.append(
            {
                "clause_key": key,
                "value": clause.value,
                "decode": clause.decode,
                "classification": clause.classification.value,
                "citation": clause.citation.model_dump() if clause.citation else None,
            }
        )
    return items[:max_clauses]


def gemini_verdict(decode: PolicyDecode, scenario: str) -> ClaimSimulatorResponse:
    try:
        client = _get_client()
    except GeminiNotConfiguredError as exc:
        return ClaimSimulatorResponse(
            verdict=ClaimVerdict.INSUFFICIENT_INFO,
            summary="We need more document detail — and the AI assist is unavailable.",
            explanation=(
                "Automatic rules could not map your scenario to clear clauses, and the server has no "
                "GEMINI_API_KEY for a deeper read. Try a preset chip or rephrase with terms from "
                "your walkthrough."
            ),
            clause_refs=[],
            engine="gemini",
        )

    model = os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL
    clauses = _clause_bundle(decode)
    prompt = f"""You are an educational insurance scenario explainer for Indian policies.
Use ONLY the clauses provided. Never recommend buying, switching, or holding a product.
Never guarantee claim payment.

Policy type: {decode.identity.policy_type.value}
Plan: {decode.identity.plan_name}
User scenario: {scenario}

Clauses (only source of truth):
{json.dumps(clauses, indent=2)}

Return ONLY JSON:
{{
  "verdict": "covered|excluded|conditional|insufficient_info",
  "summary": "one plain-English sentence",
  "explanation": "2-4 sentences for an ordinary reader",
  "clause_refs": [
    {{"clause_key": "must exist in clauses above", "role": "primary|supporting|counter"}}
  ]
}}

Rules:
- verdict must reflect document clauses, not general insurance knowledge
- if clauses are too thin, use insufficient_info with empty clause_refs
- cite at least one clause_key when verdict is not insufficient_info
- do not invent clause keys
"""

    try:
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            ),
        )
    except Exception:
        logger.exception("simulator_gemini_failed policy_type=%s", decode.identity.policy_type.value)
        return ClaimSimulatorResponse(
            verdict=ClaimVerdict.INSUFFICIENT_INFO,
            summary="We couldn't run a deeper scenario check right now.",
            explanation="Please try again in a moment or pick a preset scenario chip.",
            clause_refs=[],
            engine="gemini",
        )

    raw_text = response.text
    if not raw_text:
        return ClaimSimulatorResponse(
            verdict=ClaimVerdict.INSUFFICIENT_INFO,
            summary="Not enough grounded detail to answer confidently.",
            explanation="Try a preset or describe the situation using words from your policy walkthrough.",
            clause_refs=[],
            engine="gemini",
        )

    try:
        payload = json.loads(raw_text)
        verdict = ClaimVerdict(payload["verdict"])
        refs: list[ClaimClauseRef] = []
        for item in payload.get("clause_refs", []):
            key = item.get("clause_key")
            if not key or key not in decode.clauses or decode.clauses[key].unknown:
                continue
            role = item.get("role", "supporting")
            if role not in {"primary", "supporting", "counter"}:
                role = "supporting"
            refs.append(ClaimClauseRef(clause_key=key, role=role))
        if verdict != ClaimVerdict.INSUFFICIENT_INFO and not refs:
            verdict = ClaimVerdict.INSUFFICIENT_INFO
        return ClaimSimulatorResponse(
            verdict=verdict,
            summary=str(payload.get("summary", "")).strip() or "Scenario assessment",
            explanation=str(payload.get("explanation", "")).strip()
            or "See cited clauses in your document.",
            clause_refs=refs,
            engine="gemini",
        )
    except (json.JSONDecodeError, ValidationError, KeyError, ValueError):
        logger.exception("simulator_gemini_invalid_json")
        return ClaimSimulatorResponse(
            verdict=ClaimVerdict.INSUFFICIENT_INFO,
            summary="We couldn't interpret the scenario against your document.",
            explanation="Try a preset chip or shorten your scenario to the core event.",
            clause_refs=[],
            engine="gemini",
        )
