from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

EVAL_DIR = Path(__file__).resolve().parents[1] / "eval"
sys.path.insert(0, str(EVAL_DIR))

import run_eval  # noqa: E402


class EvalBaselineTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cases_path = EVAL_DIR / "grounding_cases.jsonl"
        rows = [json.loads(line) for line in cases_path.read_text().splitlines() if line.strip()]
        cls.report = run_eval.evaluate(rows)

    def test_overall_baseline(self):
        self.assertEqual(self.report["total"], 27)
        self.assertEqual(self.report["correct"], 26)
        self.assertEqual(self.report["false_accept"], 0)
        self.assertEqual(self.report["false_reject"], 1)

    def test_numeric_and_citation_grounding_are_clean(self):
        for category in (
            "correct_numeric",
            "fabricated_number",
            "missing_citation",
            "word_number",
            "semantic_mismatch",
        ):
            stats = self.report["by_category"][category]
            self.assertEqual(stats["false_accept"], 0, category)
            self.assertEqual(stats["false_reject"], 0, category)

    def test_remaining_gap_is_only_derived_unit(self):
        stats = self.report["by_category"]["derived_unit"]
        self.assertEqual(stats["false_reject"], 1)
        errors = {item["id"] for item in self.report["misclassified"]}
        self.assertEqual(errors, {"derived-days"})


if __name__ == "__main__":
    unittest.main()
