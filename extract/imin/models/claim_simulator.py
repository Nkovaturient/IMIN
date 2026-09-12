from __future__ import annotations

from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field

from imin.models.policy_decode import PolicyDecode


class ClaimVerdict(str, Enum):
    COVERED = "covered"
    EXCLUDED = "excluded"
    CONDITIONAL = "conditional"
    INSUFFICIENT_INFO = "insufficient_info"


class ClaimClauseRef(BaseModel):
    clause_key: str
    role: Literal["primary", "supporting", "counter"] = "supporting"


class ClaimSimulatorRequest(BaseModel):
    decode: PolicyDecode
    scenario: str = Field(..., min_length=3, max_length=2000)
    preset_id: str | None = None


class ClaimSimulatorResponse(BaseModel):
    verdict: ClaimVerdict
    summary: str
    explanation: str
    clause_refs: list[ClaimClauseRef]
    preset_id: str | None = None
    engine: Literal["rules", "gemini"]
    disclaimer: str = (
        "Educational only — not claim advice, legal advice, or a guarantee of payment."
    )
