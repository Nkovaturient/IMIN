from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field


class PolicyType(str, Enum):
    HEALTH = "health"
    TERM = "term"
    LIFE = "life"
    SAVINGS = "savings"


class Classification(str, Enum):
    COVERED = "covered"
    EXCLUDED = "excluded"
    CONDITIONAL = "conditional"
    NEUTRAL = "neutral"


class WeighingSide(str, Enum):
    GIVES = "gives"
    WITHHOLDS = "withholds"
    COSTS = "costs"


class Citation(BaseModel):
    page: int
    span: str
    excerpt: str


class GroundedField(BaseModel):
    key: str
    value: str | None = None
    decode: str
    classification: Classification
    citation: Citation | None = None
    unknown: bool = False


class Chapter(BaseModel):
    id: str
    title: str
    clause_keys: list[str]


class WeighingRow(BaseModel):
    side: WeighingSide
    label: str
    field_key: str


class CalculatorSpec(BaseModel):
    id: str
    label: str
    formula_id: str
    inputs_from_fields: list[str]
    description: str


class PolicyIdentity(BaseModel):
    id: str
    policy_type: PolicyType
    insurer: str
    plan_name: str
    uin: str | None = None
    catalog_version: str = "1.0"
    source_kind: Literal["catalog_prospectus", "uploaded_document"] = "catalog_prospectus"
    source_url: str
    retrieved_at: date


class PolicyDecode(BaseModel):
    identity: PolicyIdentity
    illustrative_note: str = (
        "Numbers shown are illustrative from the public prospectus, not your issued policy schedule."
    )
    chapters: list[Chapter]
    clauses: dict[str, GroundedField]
    weighing: list[WeighingRow]
    calculators: list[CalculatorSpec]


class CatalogSummary(BaseModel):
    id: str
    policy_type: PolicyType
    insurer: str
    plan_name: str
    uin: str | None = None


class CatalogListResponse(BaseModel):
    items: list[CatalogSummary]
