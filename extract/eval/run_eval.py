from __future__ import annotations

import argparse
import json
from collections import defaultdict
from datetime import date
from pathlib import Path

from imin.models.policy_decode import (
    Citation,
    Classification,
    GroundedField,
    PolicyDecode,
    PolicyIdentity,
    PolicyType,
)
from imin.pipeline.extract_local import PageExtract
from imin.pipeline.validate import validate_citations

CASES_PATH = Path(__file__).with_name("grounding_cases.jsonl")

IDENTITY = PolicyIdentity(
    id="eval",
    policy_type=PolicyType.HEALTH,
    insurer="Eval",
    plan_name="Eval",
    source_url="https://example.com",
    retrieved_at=date(2026, 1, 1),
)


def _accepted(row: dict) -> bool:
    excerpt = row["excerpt"]
    citation = None if excerpt is None else Citation(page=row["page"], span="eval", excerpt=excerpt)
    clause = GroundedField(
        key=row["id"],
        value=row["value"],
        decode="eval",
        classification=Classification.COVERED,
        citation=citation,
        unknown=False,
    )
    decode = PolicyDecode(
        identity=IDENTITY,
        chapters=[],
        clauses={row["id"]: clause},
        weighing=[],
        calculators=[],
    )
    pages = [PageExtract(page=1, text=row["page_text"])]
    result = validate_citations(decode, pages).clauses[row["id"]]
    return not result.unknown


def evaluate(rows: list[dict]) -> dict:
    counts = defaultdict(int)
    by_category = defaultdict(lambda: {"n": 0, "false_accept": 0, "false_reject": 0, "correct": 0})
    misclassified = []

    for row in rows:
        accepted = _accepted(row)
        expected = row["expected"] == "accept"
        bucket = by_category[row["category"]]
        bucket["n"] += 1

        if accepted == expected:
            counts["correct"] += 1
            bucket["correct"] += 1
        elif accepted and not expected:
            counts["false_accept"] += 1
            bucket["false_accept"] += 1
            misclassified.append({"id": row["id"], "category": row["category"], "error": "false_accept"})
        else:
            counts["false_reject"] += 1
            bucket["false_reject"] += 1
            misclassified.append({"id": row["id"], "category": row["category"], "error": "false_reject"})

    expected_reject = sum(1 for r in rows if r["expected"] == "reject")
    expected_accept = sum(1 for r in rows if r["expected"] == "accept")
    return {
        "total": len(rows),
        "expected_accept": expected_accept,
        "expected_reject": expected_reject,
        "correct": counts["correct"],
        "false_accept": counts["false_accept"],
        "false_reject": counts["false_reject"],
        "false_accept_rate": counts["false_accept"] / expected_reject if expected_reject else 0.0,
        "false_reject_rate": counts["false_reject"] / expected_accept if expected_accept else 0.0,
        "false_accept_rate_all": counts["false_accept"] / len(rows) if rows else 0.0,
        "false_reject_rate_all": counts["false_reject"] / len(rows) if rows else 0.0,
        "by_category": dict(by_category),
        "misclassified": misclassified,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Measure citation-grounding false accepts/rejects.")
    parser.add_argument("--cases", type=Path, default=CASES_PATH)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    rows = [json.loads(line) for line in args.cases.read_text().splitlines() if line.strip()]
    report = evaluate(rows)

    if args.json:
        print(json.dumps(report, indent=2))
        return

    print(f"cases: {report['total']}  (accept {report['expected_accept']}, reject {report['expected_reject']})")
    print(f"correct: {report['correct']}")
    print(
        f"false accepts: {report['false_accept']}/{report['expected_reject']} "
        f"({report['false_accept_rate']:.1%} of rejects)"
    )
    print(
        f"false rejects: {report['false_reject']}/{report['expected_accept']} "
        f"({report['false_reject_rate']:.1%} of accepts)"
    )
    print("\nby category:")
    for category, stats in sorted(report["by_category"].items()):
        print(
            f"  {category:<20} n={stats['n']:<2} correct={stats['correct']:<2} "
            f"FA={stats['false_accept']} FR={stats['false_reject']}"
        )
    if report["misclassified"]:
        print("\nmisclassified:")
        for item in report["misclassified"]:
            print(f"  {item['error']:<12} {item['id']} ({item['category']})")


if __name__ == "__main__":
    main()
