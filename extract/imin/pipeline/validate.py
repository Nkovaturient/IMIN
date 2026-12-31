from __future__ import annotations

import re
from decimal import Decimal, InvalidOperation

from imin.models.policy_decode import GroundedField, PolicyDecode
from imin.pipeline.extract_local import PageExtract

_DIGITS = {
    "zero": 0,
    "one": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
    "six": 6,
    "seven": 7,
    "eight": 8,
    "nine": 9,
    "ten": 10,
    "eleven": 11,
    "twelve": 12,
    "thirteen": 13,
    "fourteen": 14,
    "fifteen": 15,
    "sixteen": 16,
    "seventeen": 17,
    "eighteen": 18,
    "nineteen": 19,
}

_TENS = {
    "twenty": 20,
    "thirty": 30,
    "forty": 40,
    "fifty": 50,
    "sixty": 60,
    "seventy": 70,
    "eighty": 80,
    "ninety": 90,
}

_SCALES = {
    "hundred": 100,
    "thousand": 1000,
    "lakh": 100000,
    "lakhs": 100000,
    "lac": 100000,
    "lacs": 100000,
    "crore": 10000000,
    "crores": 10000000,
    "million": 1000000,
    "millions": 1000000,
    "billion": 1000000000,
    "billions": 1000000000,
}

_NUMBER_WORDS = set(_DIGITS) | set(_TENS) | set(_SCALES)

_STOPWORDS = {
    "a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with",
    "by", "at", "as", "from", "is", "are", "was", "were", "be", "been",
    "being", "it", "its", "this", "that", "these", "those", "any", "all",
    "each", "per", "under", "during", "after", "before", "if", "then", "than",
    "which", "who", "whom", "will", "shall",
}

_GENERIC_DOMAIN_WORDS = {
    "policy", "plan", "period", "day", "days", "month", "months", "year",
    "years", "amount", "value", "sum", "insured", "insurer", "cover",
    "covered", "coverage", "apply", "applies", "applied", "claim", "claims",
    "insurance", "company", "person", "rs", "inr", "rupee", "rupees",
}

_NEGATION_WORDS = {
    "no", "not", "never", "none", "neither", "nor", "without", "unless",
    "except", "exclude", "excluded", "excludes", "excluding", "exclusion",
    "exclusions", "barred", "prohibited", "void", "unavailable", "cannot",
}

_WORD_PATTERN = re.compile("[a-z]+")
_TOKEN_PATTERN = re.compile(r"\d[\d,]*(?:\.\d+)?|[a-z]+")


def _normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def _page_text(pages: list[PageExtract], page_number: int) -> str:
    for page in pages:
        if page.page == page_number:
            parts = [page.text, *page.tables]
            return _normalize("\n".join(parts))
    return ""


def _to_decimal(token: str) -> Decimal | None:
    try:
        return Decimal(token.replace(",", ""))
    except InvalidOperation:
        return None


def _canonical(value: Decimal) -> str:
    normalized = value.normalize()
    if normalized == normalized.to_integral_value():
        return format(normalized.quantize(Decimal("1")), "f")
    return format(normalized, "f")


def _words_to_number(words: list[str]) -> int | None:
    if not words:
        return None
    total = 0
    current = 0
    for word in words:
        if word in _DIGITS:
            current += _DIGITS[word]
        elif word in _TENS:
            current += _TENS[word]
        elif word == "hundred":
            current = (current or 1) * 100
        elif word in _SCALES:
            total += (current or 1) * _SCALES[word]
            current = 0
    return total + current


def _numbers(text: str) -> set[str]:
    """Canonical numeric values found in text, including spelled-out numbers.

    "thirty", "30", "30.0" all canonicalise to "30"; "5 lakh" and "5,00,000"
    canonicalise to "500000" so equivalent renderings compare equal.
    """
    lowered = text.lower().replace("-", " ")
    tokens = _TOKEN_PATTERN.findall(lowered)
    found: set[str] = set()
    index = 0
    while index < len(tokens):
        token = tokens[index]
        if token[0].isdigit():
            value = _to_decimal(token)
            index += 1
            if value is not None and index < len(tokens) and tokens[index] in _SCALES:
                value *= _SCALES[tokens[index]]
                index += 1
            if value is not None:
                found.add(_canonical(value))
            continue

        if token in _NUMBER_WORDS:
            words: list[str] = []
            while index < len(tokens):
                current = tokens[index]
                if current in _NUMBER_WORDS:
                    words.append(current)
                    index += 1
                elif (
                    current == "and"
                    and index + 1 < len(tokens)
                    and tokens[index + 1] in _NUMBER_WORDS
                ):
                    index += 1
                else:
                    break
            number = _words_to_number(words)
            if number is not None:
                found.add(_canonical(Decimal(number)))
            continue

        index += 1
    return found


def _has_negation(text: str) -> bool:
    return any(word in _NEGATION_WORDS for word in _WORD_PATTERN.findall(text.lower()))


def _content_words(text: str) -> set[str]:
    return {
        word
        for word in _WORD_PATTERN.findall(text.lower())
        if word not in _STOPWORDS
        and word not in _GENERIC_DOMAIN_WORDS
        and word not in _NUMBER_WORDS
    }


def _lexically_aligned(value: str, excerpt: str) -> bool:
    claimed_words = _content_words(value)
    if not claimed_words:
        return True
    excerpt_words = set(_WORD_PATTERN.findall(excerpt.lower()))
    return len(claimed_words & excerpt_words) / len(claimed_words) >= 0.5


def _is_grounded(clause: GroundedField, page_text: str) -> bool:
    citation = clause.citation
    if citation is None:
        return False

    excerpt = _normalize(citation.excerpt)
    if not excerpt or excerpt not in page_text:
        return False

    claimed = _numbers(clause.value or "")
    if not claimed <= _numbers(excerpt):
        return False

    if _has_negation(clause.value or "") != _has_negation(excerpt):
        return False

    return _lexically_aligned(clause.value or "", excerpt)


def validate_citations(decode: PolicyDecode, pages: list[PageExtract]) -> PolicyDecode:
    updated_clauses: dict[str, GroundedField] = {}
    for key, clause in decode.clauses.items():
        if clause.unknown:
            updated_clauses[key] = clause
            continue

        if _is_grounded(clause, _page_text(pages, clause.citation.page if clause.citation else -1)):
            updated_clauses[key] = clause
            continue

        updated_clauses[key] = GroundedField(
            key=clause.key,
            value=None,
            decode="Could not be verified against the document.",
            classification=clause.classification,
            citation=None,
            unknown=True,
        )

    return decode.model_copy(update={"clauses": updated_clauses})
