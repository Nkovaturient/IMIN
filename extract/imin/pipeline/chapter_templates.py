from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from imin.models.policy_decode import CalculatorSpec, Chapter, PolicyType

CATALOG_ROOT = Path(__file__).resolve().parents[3] / "data" / "catalog"

TYPE_DIRS: dict[PolicyType, str] = {
    PolicyType.HEALTH: "health",
    PolicyType.TERM: "term",
    PolicyType.LIFE: "life",
    PolicyType.SAVINGS: "savings",
}


@dataclass
class PolicyTemplate:
    chapters: list[Chapter]
    clause_keys: list[str]
    calculators: list[CalculatorSpec]


@lru_cache(maxsize=4)
def get_policy_template(policy_type: PolicyType) -> PolicyTemplate:
    folder = CATALOG_ROOT / TYPE_DIRS[policy_type]
    sample_path = next(folder.glob("*.json"))
    data = json.loads(sample_path.read_text(encoding="utf-8"))

    chapters = [Chapter.model_validate(ch) for ch in data["chapters"]]
    clause_keys: list[str] = []
    for chapter in chapters:
        clause_keys.extend(chapter.clause_keys)

    calculators = [CalculatorSpec.model_validate(item) for item in data.get("calculators", [])]
    return PolicyTemplate(chapters=chapters, clause_keys=clause_keys, calculators=calculators)
