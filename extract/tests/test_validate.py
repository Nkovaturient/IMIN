from __future__ import annotations

import unittest
from datetime import date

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

PAGE_TEXT = (
    "The Company shall indemnify the Insured Person for Medical Expenses incurred "
    "during Hospitalization of the Insured Person. "
    "The notice period is thirty days. The waiting period is 30 days. "
    "The review window is thirty (30) days. The cooling period is twenty-one days. "
    "The sum insured is Rs 5,00,000. The deductible is 0.50%. "
    "The cover is one lakh fifty thousand rupees. The maximum is 2,00,00,000. "
    "The grace period is 5,00,000. The free-look period is 30 days. "
    "No 30-day waiting period applies. "
    "Pre-existing diseases are covered after 48 months."
)


def _clause(
    value: str | None,
    excerpt: str | None,
    *,
    page: int = 1,
    classification: Classification = Classification.COVERED,
    unknown: bool = False,
) -> GroundedField:
    citation = None if excerpt is None else Citation(page=page, span="s", excerpt=excerpt)
    return GroundedField(
        key="k",
        value=value,
        decode="Original decode.",
        classification=classification,
        citation=citation,
        unknown=unknown,
    )


def _decode(clause: GroundedField) -> PolicyDecode:
    return PolicyDecode(
        identity=PolicyIdentity(
            id="test",
            policy_type=PolicyType.HEALTH,
            insurer="Insurer",
            plan_name="Plan",
            source_url="https://example.com",
            retrieved_at=date(2026, 1, 1),
        ),
        chapters=[],
        clauses={"k": clause},
        weighing=[],
        calculators=[],
    )


def _validate(clause: GroundedField, pages: list[PageExtract] | None = None) -> GroundedField:
    result = validate_citations(
        _decode(clause),
        pages if pages is not None else [PageExtract(page=1, text=PAGE_TEXT)],
    )
    return result.clauses["k"]


class ValidateCitationsTest(unittest.TestCase):
    def assertBlocked(self, clause: GroundedField) -> None:
        self.assertTrue(clause.unknown)
        self.assertIsNone(clause.value)
        self.assertIsNone(clause.citation)
        self.assertEqual(clause.decode, "Could not be verified against the document.")

    def assertKept(self, clause: GroundedField, original: GroundedField) -> None:
        self.assertFalse(clause.unknown)
        self.assertEqual(clause.value, original.value)
        self.assertEqual(clause.decode, original.decode)
        self.assertIsNotNone(clause.citation)

    # --- regressions the grounding patch was written for -------------------

    def test_correct_value_is_kept(self):
        clause = _clause("Rs 5,00,000", "The sum insured is Rs 5,00,000.")
        self.assertKept(_validate(clause), clause)

    def test_fabricated_value_is_blocked(self):
        clause = _clause("Rs 50,00,000", "The sum insured is Rs 5,00,000.")
        self.assertBlocked(_validate(clause))

    def test_missing_citation_is_blocked(self):
        clause = _clause("Rs 5,00,000", None)
        self.assertBlocked(_validate(clause))

    # --- number-word equivalence (requested) -------------------------------

    def test_digits_match_spelled_out_excerpt(self):
        clause = _clause("30 days", "The notice period is thirty days.")
        self.assertKept(_validate(clause), clause)

    def test_spelled_out_value_matches_digits_in_excerpt(self):
        clause = _clause("thirty days", "The waiting period is 30 days.")
        self.assertKept(_validate(clause), clause)

    def test_spelled_out_wrong_value_is_still_blocked(self):
        # Empty digit-set used to make any word-valued claim pass silently.
        clause = _clause("fifty days", "The waiting period is 30 days.")
        self.assertBlocked(_validate(clause))

    def test_spelled_out_number_mismatch_is_blocked(self):
        clause = _clause("forty days", "The notice period is thirty days.")
        self.assertBlocked(_validate(clause))

    def test_word_and_digit_pair_matches(self):
        clause = _clause("30 days", "The review window is thirty (30) days.")
        self.assertKept(_validate(clause), clause)

    def test_hyphenated_number_word(self):
        clause = _clause("21 days", "The cooling period is twenty-one days.")
        self.assertKept(_validate(clause), clause)

    def test_indian_scale_words_match_commas(self):
        clause = _clause("Rs 1,50,000", "The cover is one lakh fifty thousand rupees.")
        self.assertKept(_validate(clause), clause)

    def test_digits_with_scale_word_match_commas(self):
        clause = _clause("5 lakh", "The grace period is 5,00,000.")
        self.assertKept(_validate(clause), clause)

    def test_crore_scale_word_matches_commas(self):
        clause = _clause("2 crore", "The maximum is 2,00,00,000.")
        self.assertKept(_validate(clause), clause)

    def test_trailing_decimal_zero_matches(self):
        clause = _clause("0.5%", "The deductible is 0.50%.")
        self.assertKept(_validate(clause), clause)

    def test_plain_digits_match_grouped_digits(self):
        clause = _clause("500000", "The sum insured is Rs 5,00,000.")
        self.assertKept(_validate(clause), clause)

    # --- remaining grounding rules -----------------------------------------

    def test_excerpt_not_on_page_is_blocked(self):
        clause = _clause("Rs 5,00,000", "This sentence is nowhere in the page.")
        self.assertBlocked(_validate(clause))

    def test_missing_page_is_blocked(self):
        clause = _clause("Rs 5,00,000", "The sum insured is Rs 5,00,000.", page=99)
        self.assertBlocked(_validate(clause))

    def test_empty_excerpt_is_blocked(self):
        clause = _clause("Rs 5,00,000", "")
        self.assertBlocked(_validate(clause))

    def test_unknown_clause_is_left_untouched(self):
        clause = _clause("Rs 9,99,999", None, unknown=True)
        result = _validate(clause)
        self.assertTrue(result.unknown)
        self.assertEqual(result.value, "Rs 9,99,999")

    def test_non_numeric_value_with_valid_excerpt_is_kept(self):
        clause = _clause("In-patient hospitalization", "during Hospitalization of the Insured Person")
        self.assertKept(_validate(clause), clause)

    def test_value_none_with_valid_excerpt_is_kept(self):
        clause = _clause(None, "The sum insured is Rs 5,00,000.")
        self.assertKept(_validate(clause), clause)

    def test_fabricated_number_with_valid_second_number_is_blocked(self):
        clause = _clause("Rs 50,00,000 and 30 days", "The review window is thirty (30) days.")
        self.assertBlocked(_validate(clause))

    def test_wrong_field_same_number_is_blocked(self):
        clause = _clause("Waiting period is 30 days", "The free-look period is 30 days.")
        self.assertBlocked(_validate(clause))

    def test_negation_in_value_but_not_excerpt_is_blocked(self):
        clause = _clause("No waiting period applies", "The notice period is thirty days.")
        self.assertBlocked(_validate(clause))

    def test_negation_in_excerpt_but_not_value_is_blocked(self):
        clause = _clause("30 days waiting period", "No 30-day waiting period applies.")
        self.assertBlocked(_validate(clause))

    def test_excluded_claim_against_covered_quote_is_blocked(self):
        clause = _clause(
            "Pre-existing diseases excluded",
            "Pre-existing diseases are covered after 48 months.",
        )
        self.assertBlocked(_validate(clause))

    def test_table_text_counts_as_page_text(self):
        clause = _clause("Rs 5,00,000", "Sum Insured Rs 5,00,000")
        pages = [PageExtract(page=1, text="Other text", tables=["Sum Insured Rs 5,00,000"])]
        self.assertKept(_validate(clause, pages), clause)


if __name__ == "__main__":
    unittest.main()
