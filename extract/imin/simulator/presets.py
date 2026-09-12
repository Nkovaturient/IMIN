from __future__ import annotations

from dataclasses import dataclass

from imin.models.policy_decode import PolicyType


@dataclass(frozen=True)
class ScenarioPreset:
    id: str
    label: str
    policy_types: frozenset[PolicyType]
    keywords: frozenset[str]
    primary_clause_keys: tuple[str, ...]
    supporting_clause_keys: tuple[str, ...] = ()


PRESETS: tuple[ScenarioPreset, ...] = (
    ScenarioPreset(
        id="health-dengue-hospitalization",
        label="Hospitalized for dengue",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {"dengue", "dengue fever", "viral fever", "hospitalized", "hospitalisation", "admitted"}
        ),
        primary_clause_keys=("hospitalization",),
        supporting_clause_keys=(
            "initial_waiting",
            "specific_disease_waiting",
            "standard_exclusions",
            "room_rent_cap",
        ),
    ),
    ScenarioPreset(
        id="health-emergency-surgery",
        label="Emergency appendectomy",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {"appendectomy", "appendix", "emergency surgery", "surgery", "operation", "operated"}
        ),
        primary_clause_keys=("hospitalization", "day_care"),
        supporting_clause_keys=("initial_waiting", "standard_exclusions", "sub_limits"),
    ),
    ScenarioPreset(
        id="health-knee-replacement",
        label="Planned knee replacement",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {"knee replacement", "joint replacement", "orthopedic", "orthopaedic", "planned surgery"}
        ),
        primary_clause_keys=("hospitalization",),
        supporting_clause_keys=(
            "initial_waiting",
            "ped_waiting",
            "specific_disease_waiting",
            "room_rent_cap",
            "co_pay",
        ),
    ),
    ScenarioPreset(
        id="health-outpatient-dental",
        label="Outpatient dental treatment",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {"dental", "tooth", "teeth", "root canal", "outpatient", "opd", "clinic visit"}
        ),
        primary_clause_keys=("cosmetic_exclusion", "standard_exclusions"),
        supporting_clause_keys=("hospitalization",),
    ),
    ScenarioPreset(
        id="health-cosmetic-procedure",
        label="Cosmetic skin procedure",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {"cosmetic", "plastic surgery", "botox", "liposuction", "aesthetic", "beauty treatment"}
        ),
        primary_clause_keys=("cosmetic_exclusion", "standard_exclusions"),
        supporting_clause_keys=("hospitalization",),
    ),
    ScenarioPreset(
        id="term-death-within-2-years",
        label="Death within 2 years of policy start",
        policy_types=frozenset({PolicyType.TERM}),
        keywords=frozenset(
            {"death", "died", "passed away", "within 2 years", "first year", "second year", "early death"}
        ),
        primary_clause_keys=("death_benefit", "incontestability"),
        supporting_clause_keys=("suicide_exclusion", "misstatement_consequences", "standard_exclusions"),
    ),
    ScenarioPreset(
        id="term-suicide-within-year",
        label="Death by suicide within first year",
        policy_types=frozenset({PolicyType.TERM, PolicyType.LIFE, PolicyType.SAVINGS}),
        keywords=frozenset({"suicide", "self-harm", "self harm", "took own life"}),
        primary_clause_keys=("suicide_exclusion",),
        supporting_clause_keys=("death_benefit", "grace_period"),
    ),
    ScenarioPreset(
        id="term-undisclosed-preexisting",
        label="Death with undisclosed pre-existing condition",
        policy_types=frozenset({PolicyType.TERM, PolicyType.LIFE}),
        keywords=frozenset(
            {
                "pre-existing",
                "preexisting",
                "undisclosed",
                "did not declare",
                "hidden condition",
                "misstatement",
                "wrong information",
            }
        ),
        primary_clause_keys=("misstatement_consequences", "incontestability"),
        supporting_clause_keys=("death_benefit", "standard_exclusions"),
    ),
    ScenarioPreset(
        id="term-accidental-death",
        label="Accidental death",
        policy_types=frozenset({PolicyType.TERM}),
        keywords=frozenset({"accident", "accidental", "road accident", "car crash", "fall from height"}),
        primary_clause_keys=("death_benefit", "accidental_death_rider"),
        supporting_clause_keys=("standard_exclusions", "suicide_exclusion"),
    ),
    ScenarioPreset(
        id="life-surrender-early",
        label="Surrender in year 2",
        policy_types=frozenset({PolicyType.LIFE}),
        keywords=frozenset(
            {"surrender", "exit early", "stop policy", "cancel policy", "year 2", "second year"}
        ),
        primary_clause_keys=("surrender_value", "paid_up_value"),
        supporting_clause_keys=("grace_period", "maturity_benefit"),
    ),
    ScenarioPreset(
        id="life-death-during-term",
        label="Death during policy term",
        policy_types=frozenset({PolicyType.LIFE}),
        keywords=frozenset({"death", "died", "passed away", "during term", "nominee claim"}),
        primary_clause_keys=("death_benefit", "death_claim_process"),
        supporting_clause_keys=("suicide_exclusion", "standard_exclusions", "simple_reversionary_bonus"),
    ),
    ScenarioPreset(
        id="life-loan-against-policy",
        label="Loan against policy",
        policy_types=frozenset({PolicyType.LIFE}),
        keywords=frozenset({"loan", "borrow", "policy loan", "advance against policy"}),
        primary_clause_keys=("surrender_value", "paid_up_value"),
        supporting_clause_keys=("grace_period",),
    ),
    ScenarioPreset(
        id="savings-surrender-year-3",
        label="Surrender in year 3",
        policy_types=frozenset({PolicyType.SAVINGS}),
        keywords=frozenset(
            {"surrender", "exit early", "stop policy", "cancel policy", "year 3", "third year"}
        ),
        primary_clause_keys=("surrender_charges", "lock_in_period"),
        supporting_clause_keys=("guaranteed_maturity", "free_look"),
    ),
    ScenarioPreset(
        id="savings-maturity-end",
        label="Maturity at end of term",
        policy_types=frozenset({PolicyType.SAVINGS}),
        keywords=frozenset({"maturity", "end of term", "policy ends", "full term", "complete term"}),
        primary_clause_keys=("guaranteed_maturity", "illustrated_maturity"),
        supporting_clause_keys=("death_benefit", "guaranteed_irr"),
    ),
    ScenarioPreset(
        id="savings-partial-withdrawal",
        label="Partial withdrawal in year 5",
        policy_types=frozenset({PolicyType.SAVINGS}),
        keywords=frozenset(
            {"partial withdrawal", "withdraw part", "take out money", "year 5", "fifth year", "mid term cash"}
        ),
        primary_clause_keys=("surrender_charges", "lock_in_period"),
        supporting_clause_keys=("guaranteed_maturity", "premium_paying_term"),
    ),
)


def presets_for_type(policy_type: PolicyType) -> list[ScenarioPreset]:
    return [preset for preset in PRESETS if policy_type in preset.policy_types]


def get_preset(preset_id: str) -> ScenarioPreset | None:
    for preset in PRESETS:
        if preset.id == preset_id:
            return preset
    return None


def match_preset_by_text(policy_type: PolicyType, scenario: str) -> ScenarioPreset | None:
    normalized = scenario.lower()
    candidates = presets_for_type(policy_type)
    best: ScenarioPreset | None = None
    best_score = 0
    for preset in candidates:
        score = sum(1 for keyword in preset.keywords if keyword in normalized)
        if score > best_score:
            best_score = score
            best = preset
    return best if best_score > 0 else None
