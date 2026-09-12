from __future__ import annotations

import re

from imin.models.claim_simulator import ClaimClauseRef, ClaimSimulatorResponse, ClaimVerdict
from imin.models.policy_decode import Classification, GroundedField, PolicyDecode, PolicyType
from imin.simulator.presets import ScenarioPreset, get_preset, match_preset_by_text

_SCENARIO_STOPWORDS = frozenset(
    {
        "a",
        "an",
        "the",
        "my",
        "for",
        "in",
        "on",
        "at",
        "to",
        "of",
        "and",
        "or",
        "is",
        "was",
        "be",
        "if",
        "what",
        "when",
        "how",
        "would",
        "this",
        "that",
        "with",
        "from",
        "about",
        "policy",
        "claim",
        "cover",
        "covered",
        "insurance",
    }
)


def _normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def _scenario_tokens(scenario: str) -> set[str]:
    tokens = re.findall(r"[a-z0-9]+", _normalize(scenario))
    return {token for token in tokens if len(token) > 2 and token not in _SCENARIO_STOPWORDS}


def _clause(decode: PolicyDecode, key: str) -> GroundedField | None:
    return decode.clauses.get(key)


def _known_clause_keys(decode: PolicyDecode, keys: tuple[str, ...]) -> list[str]:
    return [key for key in keys if _clause(decode, key) and not _clause(decode, key).unknown]


def _refs(
    keys: tuple[str, ...] | list[str],
    *,
    primary: str | None = None,
) -> list[ClaimClauseRef]:
    refs: list[ClaimClauseRef] = []
    for key in keys:
        role: ClaimClauseRef["role"] = "primary" if key == primary else "supporting"
        refs.append(ClaimClauseRef(clause_key=key, role=role))
    return refs


def _response(
    *,
    verdict: ClaimVerdict,
    summary: str,
    explanation: str,
    clause_keys: tuple[str, ...] | list[str],
    primary: str | None = None,
    preset_id: str | None = None,
) -> ClaimSimulatorResponse:
    primary_key = primary or (clause_keys[0] if clause_keys else None)
    return ClaimSimulatorResponse(
        verdict=verdict,
        summary=summary,
        explanation=explanation,
        clause_refs=_refs(clause_keys, primary=primary_key),
        preset_id=preset_id,
        engine="rules",
    )


def _text_hits(scenario: str, keywords: frozenset[str]) -> bool:
    normalized = _normalize(scenario)
    return any(keyword in normalized for keyword in keywords)


def _clause_text_blob(clause: GroundedField) -> str:
    parts = [clause.key, clause.value or "", clause.decode]
    if clause.citation:
        parts.extend([clause.citation.span, clause.citation.excerpt])
    return _normalize(" ".join(parts))


def _clause_relevance(clause: GroundedField, tokens: set[str]) -> int:
    blob = _clause_text_blob(clause)
    return sum(1 for token in tokens if token in blob)


def _relevant_clauses(decode: PolicyDecode, tokens: set[str], limit: int = 5) -> list[str]:
    scored: list[tuple[int, str]] = []
    for key, clause in decode.clauses.items():
        if clause.unknown:
            continue
        score = _clause_relevance(clause, tokens)
        if score > 0:
            scored.append((score, key))
    scored.sort(key=lambda item: (-item[0], item[1]))
    return [key for _, key in scored[:limit]]


def _missing_primary(decode: PolicyDecode, keys: tuple[str, ...]) -> bool:
    known = _known_clause_keys(decode, keys)
    return len(known) == 0


def _evaluate_health(
    decode: PolicyDecode,
    scenario: str,
    preset: ScenarioPreset,
) -> ClaimSimulatorResponse | None:
    if preset.id in {"health-outpatient-dental", "health-cosmetic-procedure"}:
        keys = _known_clause_keys(decode, preset.primary_clause_keys + preset.supporting_clause_keys)
        if not keys:
            return None
        cosmetic = _clause(decode, "cosmetic_exclusion")
        if cosmetic and cosmetic.classification == Classification.EXCLUDED:
            return _response(
                verdict=ClaimVerdict.EXCLUDED,
                summary="Routine or cosmetic care is usually outside hospitalization cover.",
                explanation=(
                    "Your scenario sounds like outpatient or cosmetic care. The policy's exclusion "
                    "wording is the starting point — not every clinic visit or dental visit is paid "
                    "like an in-patient hospitalization."
                ),
                clause_keys=keys,
                primary="cosmetic_exclusion" if "cosmetic_exclusion" in keys else keys[0],
                preset_id=preset.id,
            )
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary="Outpatient or dental care may be limited unless tied to covered hospitalization.",
            explanation=(
                "Even when a benefit exists, outpatient dental or cosmetic visits often sit outside "
                "standard hospitalization cover unless the document ties them to a listed procedure or "
                "accident."
            ),
            clause_keys=keys,
            primary=keys[0],
            preset_id=preset.id,
        )

    keys = _known_clause_keys(
        decode,
        preset.primary_clause_keys + preset.supporting_clause_keys,
    )
    if _missing_primary(decode, preset.primary_clause_keys):
        return None

    hospitalization = _clause(decode, "hospitalization")
    if hospitalization and hospitalization.classification == Classification.EXCLUDED:
        return _response(
            verdict=ClaimVerdict.EXCLUDED,
            summary="Hospitalization benefit is marked excluded or unavailable in this decode.",
            explanation=(
                "The hospitalization clause in your document is tagged as not covered or unknown. "
                "Without a covered hospitalization benefit, this scenario is unlikely to pay as a "
                "standard claim."
            ),
            clause_keys=keys,
            primary="hospitalization",
            preset_id=preset.id,
        )

    if _text_hits(scenario, frozenset({"cosmetic", "dental", "botox", "aesthetic"})):
        cosmetic = _clause(decode, "cosmetic_exclusion")
        if cosmetic and cosmetic.classification == Classification.EXCLUDED:
            return _response(
                verdict=ClaimVerdict.EXCLUDED,
                summary="Cosmetic or dental-style care is often excluded.",
                explanation=(
                    "The scenario mentions cosmetic or dental care. Check the exclusion clause first "
                    "before assuming hospitalization cover applies."
                ),
                clause_keys=tuple(dict.fromkeys(["cosmetic_exclusion", *keys])),
                primary="cosmetic_exclusion",
                preset_id=preset.id,
            )

    waiting_keys = [key for key in ("initial_waiting", "ped_waiting", "specific_disease_waiting") if key in keys]
    summary = "Hospitalization may be payable, but waiting periods and limits still apply."
    explanation = (
        "In-patient treatment can fall under hospitalization cover, but payout depends on waiting "
        "periods, room-rent caps, co-pay, and whether the illness or procedure is excluded or "
        "sub-limited in your actual schedule."
    )
    if waiting_keys:
        primary = "hospitalization" if "hospitalization" in keys else waiting_keys[0]
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary=summary,
            explanation=explanation,
            clause_keys=keys,
            primary=primary,
            preset_id=preset.id,
        )

    return _response(
        verdict=ClaimVerdict.CONDITIONAL,
        summary=summary,
        explanation=explanation,
        clause_keys=keys,
        primary="hospitalization" if "hospitalization" in keys else keys[0],
        preset_id=preset.id,
    )


def _evaluate_term_life_death(
    decode: PolicyDecode,
    scenario: str,
    preset: ScenarioPreset,
) -> ClaimSimulatorResponse | None:
    keys = _known_clause_keys(
        decode,
        preset.primary_clause_keys + preset.supporting_clause_keys,
    )
    if _missing_primary(decode, preset.primary_clause_keys):
        return None

    if preset.id == "term-suicide-within-year" or _text_hits(
        scenario,
        frozenset({"suicide", "self-harm", "self harm"}),
    ):
        suicide = _clause(decode, "suicide_exclusion")
        if suicide:
            return _response(
                verdict=ClaimVerdict.CONDITIONAL,
                summary="Suicide within the early policy period is usually restricted, not full cover.",
                explanation=(
                    "Policies commonly limit suicide claims in the first year (sometimes longer). "
                    "The suicide exclusion clause states what is paid — often a return of premiums "
                    "rather than full sum assured."
                ),
                clause_keys=tuple(dict.fromkeys(["suicide_exclusion", *keys])),
                primary="suicide_exclusion",
                preset_id=preset.id,
            )

    if preset.id == "term-undisclosed-preexisting" or _text_hits(
        scenario,
        frozenset({"undisclosed", "misstatement", "pre-existing", "preexisting", "hidden condition"}),
    ):
        misstatement = _clause(decode, "misstatement_consequences")
        contest = _clause(decode, "incontestability")
        focus = "misstatement_consequences" if misstatement else "incontestability" if contest else keys[0]
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary="Undisclosed health facts can affect payout during contestability.",
            explanation=(
                "If material facts were not disclosed at purchase, the insurer may investigate under "
                "contestability rules. Outcome depends on timing, fraud, and what the document says "
                "about misstatements."
            ),
            clause_keys=keys,
            primary=focus,
            preset_id=preset.id,
        )

    if preset.id == "term-accidental-death":
        rider = _clause(decode, "accidental_death_rider")
        if rider and rider.classification == Classification.CONDITIONAL:
            return _response(
                verdict=ClaimVerdict.CONDITIONAL,
                summary="Accidental death may pay base cover plus rider — if the rider was bought.",
                explanation=(
                    "Base death benefit and any accidental-death rider are separate. The rider clause "
                    "only applies if you opted in and the accident meets its definition."
                ),
                clause_keys=keys,
                primary="accidental_death_rider" if "accidental_death_rider" in keys else "death_benefit",
                preset_id=preset.id,
            )

    return _response(
        verdict=ClaimVerdict.CONDITIONAL,
        summary="Death claims are assessed against exclusions, contestability, and premium status.",
        explanation=(
            "Term death benefit is the starting point, but suicide timing, exclusions, grace-period "
            "premiums, and application accuracy all affect whether full sum assured is paid."
        ),
        clause_keys=keys,
        primary="death_benefit" if "death_benefit" in keys else keys[0],
        preset_id=preset.id,
    )


def _evaluate_life_savings(
    decode: PolicyDecode,
    scenario: str,
    preset: ScenarioPreset,
) -> ClaimSimulatorResponse | None:
    keys = _known_clause_keys(
        decode,
        preset.primary_clause_keys + preset.supporting_clause_keys,
    )
    if _missing_primary(decode, preset.primary_clause_keys):
        return None

    if "surrender" in preset.id or _text_hits(scenario, frozenset({"surrender", "exit early", "cancel policy"})):
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary="Early surrender usually returns less than maturity — charges and lock-in apply.",
            explanation=(
                "Surrender value and any lock-in or surrender-charge clauses determine what you get if "
                "you stop the policy before maturity. It is a contractual payout, not a claim in the "
                "same sense as death or hospitalization."
            ),
            clause_keys=keys,
            primary=keys[0],
            preset_id=preset.id,
        )

    if preset.id == "savings-maturity-end":
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary="Maturity benefit is contractual if premiums were paid through the term.",
            explanation=(
                "At policy maturity, guaranteed and illustrated maturity values apply as stated — "
                "subject to all premiums being paid and the policy staying in force."
            ),
            clause_keys=keys,
            primary="guaranteed_maturity" if "guaranteed_maturity" in keys else keys[0],
            preset_id=preset.id,
        )

    if "death" in preset.id or _text_hits(scenario, frozenset({"death", "died", "passed away"})):
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary="Death benefit may pay, but suicide timing and exclusions still matter.",
            explanation=(
                "Life policies pay death benefit to the nominee when conditions are met. Suicide "
                "exclusions and standard exclusions in your document still govern the outcome."
            ),
            clause_keys=keys,
            primary="death_benefit" if "death_benefit" in keys else keys[0],
            preset_id=preset.id,
        )

    return _response(
        verdict=ClaimVerdict.CONDITIONAL,
        summary="This scenario depends on the savings or life clauses cited below.",
        explanation=(
            "Partial withdrawals, loans, and mid-term exits are governed by surrender, lock-in, and "
            "maturity wording — not a simple yes/no."
        ),
        clause_keys=keys,
        primary=keys[0],
        preset_id=preset.id,
    )


def _evaluate_preset(
    decode: PolicyDecode,
    scenario: str,
    preset: ScenarioPreset,
) -> ClaimSimulatorResponse | None:
    policy_type = decode.identity.policy_type
    if policy_type not in preset.policy_types:
        return None

    if policy_type == PolicyType.HEALTH:
        return _evaluate_health(decode, scenario, preset)
    if policy_type in {PolicyType.TERM, PolicyType.LIFE} and (
        "death" in preset.id or "suicide" in preset.id or "preexisting" in preset.id or "accidental" in preset.id
    ):
        return _evaluate_term_life_death(decode, scenario, preset)
    if policy_type in {PolicyType.LIFE, PolicyType.SAVINGS}:
        return _evaluate_life_savings(decode, scenario, preset)
    if policy_type == PolicyType.TERM:
        return _evaluate_term_life_death(decode, scenario, preset)
    return None


def _evaluate_generic(decode: PolicyDecode, scenario: str) -> ClaimSimulatorResponse | None:
    tokens = _scenario_tokens(scenario)
    if not tokens:
        return None

    relevant = _relevant_clauses(decode, tokens)
    if not relevant:
        return None

    primary = relevant[0]
    clause = _clause(decode, primary)
    if clause is None:
        return None

    if clause.classification == Classification.EXCLUDED:
        return _response(
            verdict=ClaimVerdict.EXCLUDED,
            summary="The closest matching clause in your document is tagged as excluded.",
            explanation=(
                "Based on wording overlap with your scenario, the strongest match is an exclusion or "
                "non-covered item in this decode. Always verify against your issued schedule."
            ),
            clause_keys=relevant,
            primary=primary,
        )

    if clause.classification == Classification.COVERED:
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary="A covered benefit may apply, but conditions in the document still control payout.",
            explanation=(
                "A clause matches your scenario and is marked covered, but real claims still depend on "
                "waiting periods, limits, documentation, and other conditional clauses."
            ),
            clause_keys=relevant,
            primary=primary,
        )

    if clause.classification == Classification.CONDITIONAL:
        return _response(
            verdict=ClaimVerdict.CONDITIONAL,
            summary="This looks conditional — several document terms still decide the outcome.",
            explanation=(
                "The best-matching clause is conditional. Read the cited sections together; payout "
                "often hinges on timing, riders, or exclusions elsewhere in the policy."
            ),
            clause_keys=relevant,
            primary=primary,
        )

    return None


def try_rules(
    decode: PolicyDecode,
    scenario: str,
    preset_id: str | None = None,
) -> ClaimSimulatorResponse | None:
    preset: ScenarioPreset | None = None
    if preset_id:
        preset = get_preset(preset_id)
        if preset is None:
            return None
    else:
        preset = match_preset_by_text(decode.identity.policy_type, scenario)

    if preset:
        result = _evaluate_preset(decode, scenario, preset)
        if result:
            return result

    return _evaluate_generic(decode, scenario)
