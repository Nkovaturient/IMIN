from __future__ import annotations

import json
from pathlib import Path

from imin.models.policy_decode import CatalogSummary, PolicyDecode, PolicyType

CATALOG_ROOT = Path(__file__).resolve().parents[2] / "data" / "catalog"

TYPE_DIRS: dict[PolicyType, str] = {
    PolicyType.HEALTH: "health",
    PolicyType.TERM: "term",
    PolicyType.LIFE: "life",
    PolicyType.SAVINGS: "savings",
}


def _iter_catalog_files() -> list[Path]:
    files: list[Path] = []
    for subdir in TYPE_DIRS.values():
        folder = CATALOG_ROOT / subdir
        if folder.is_dir():
            files.extend(sorted(folder.glob("*.json")))
    return files


def load_catalog_summaries() -> list[CatalogSummary]:
    items: list[CatalogSummary] = []
    for path in _iter_catalog_files():
        data = json.loads(path.read_text(encoding="utf-8"))
        identity = data["identity"]
        items.append(
            CatalogSummary(
                id=identity["id"],
                policy_type=PolicyType(identity["policy_type"]),
                insurer=identity["insurer"],
                plan_name=identity["plan_name"],
                uin=identity.get("uin"),
            )
        )
    return items


def load_policy_decode(plan_id: str) -> PolicyDecode | None:
    for path in _iter_catalog_files():
        data = json.loads(path.read_text(encoding="utf-8"))
        if data["identity"]["id"] == plan_id:
            return PolicyDecode.model_validate(data)
    return None


def load_schema_json() -> dict:
    schema_path = Path(__file__).resolve().parents[2] / "schema" / "policy-decode.schema.json"
    return json.loads(schema_path.read_text(encoding="utf-8"))
