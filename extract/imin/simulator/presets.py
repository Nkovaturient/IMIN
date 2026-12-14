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
        label="Admitted to hospital for dengue",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {
                "dengue",
                "dengue fever",
                "viral fever",
                "hospitalized",
                "hospitalised",
                "admitted",
                "admission",
                "hospital",
            }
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
        label="Emergency appendix surgery",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {
                "appendectomy",
                "appendix",
                "emergency surgery",
                "emergency operation",
                "surgery",
                "operation",
                "operated",
            }
        ),
        primary_clause_keys=("hospitalization", "day_care"),
        supporting_clause_keys=("initial_waiting", "standard_exclusions", "sub_limits"),
    ),
    ScenarioPreset(
        id="health-knee-replacement",
        label="Planned knee replacement surgery",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {
                "knee replacement",
                "joint replacement",
                "orthopedic",
                "orthopaedic",
                "planned surgery",
                "elective surgery",
            }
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
        label="Dental visit — no hospital stay",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {
                "dental",
                "tooth",
                "teeth",
                "root canal",
                "outpatient",
                "opd",
                "clinic visit",
                "no admission",
                "no hospital stay",
            }
        ),
        primary_clause_keys=("cosmetic_exclusion", "standard_exclusions"),
        supporting_clause_keys=("hospitalization",),
    ),
    ScenarioPreset(
        id="health-cosmetic-procedure",
        label="Cosmetic treatment (not accident-related)",
        policy_types=frozenset({PolicyType.HEALTH}),
        keywords=frozenset(
            {
                "cosmetic",
                "plastic surgery",
                "botox",
                "liposuction",
                "aesthetic",
                "beauty treatment",
                "skin treatment",
            }
        ),
        primary_clause_keys=("cosmetic_exclusion", "standard_exclusions"),
        supporting_clause_keys=("hospitalization",),
    ),
    ScenarioPreset(
        id="term-death-within-2-years",
        label="Death in the first two years",
        policy_types=frozenset({PolicyType.TERM}),
        keywords=frozenset(
            {
                "death",
                "died",
                "passed away",
                "within 2 years",
                "first two years",
                "first year",
                "second year",
                "early death",
            }
        ),
        primary_clause_keys=("death_benefit", "incontestability"),
        supporting_clause_keys=("suicide_exclusion", "misstatement_consequences", "standard_exclusions"),
    ),
    ScenarioPreset(
        id="term-suicide-within-year",
        label="Death by suicide in year one",
        policy_types=frozenset({PolicyType.TERM, PolicyType.LIFE, PolicyType.SAVINGS}),
        keywords=frozenset({"suicide", "self-harm", "self harm", "took own life", "year one", "first year"}),
        primary_clause_keys=("suicide_exclusion",),
        supporting_clause_keys=("death_benefit", "grace_period"),
    ),
    ScenarioPreset(
        id="term-undisclosed-preexisting",
        label="Death — health issue not declared at purchase",
        policy_types=frozenset({PolicyType.TERM, PolicyType.LIFE}),
        keywords=frozenset(
            {
                "pre-existing",
                "preexisting",
                "undisclosed",
                "not declared",
                "did not declare",
                "hidden condition",
                "misstatement",
                "wrong information",
                "didn't mention",
            }
        ),
        primary_clause_keys=("misstatement_consequences", "incontestability"),
        supporting_clause_keys=("death_benefit", "standard_exclusions"),
    ),
    ScenarioPreset(
        id="term-accidental-death",
        label="Death in a road accident",
        policy_types=frozenset({PolicyType.TERM}),
        keywords=frozenset(
            {"accident", "accidental", "road accident", "car crash", "bike accident", "fall from height"}
        ),
        primary_clause_keys=("death_benefit", "accidental_death_rider"),
        supporting_clause_keys=("standard_exclusions", "suicide_exclusion"),
    ),
    ScenarioPreset(
        id="life-surrender-early",
        label="Stopped the policy in year two",
        policy_types=frozenset({PolicyType.LIFE}),
        keywords=frozenset(
            {
                "surrender",
                "exit early",
                "stop policy",
                "stopped policy",
                "cancel policy",
                "year 2",
                "year two",
                "second year",
            }
        ),
        primary_clause_keys=("surrender_value", "paid_up_value"),
        supporting_clause_keys=("grace_period", "maturity_benefit"),
    ),
    ScenarioPreset(
        id="life-death-during-term",
        label="Death during the policy term",
        policy_types=frozenset({PolicyType.LIFE}),
        keywords=frozenset({"death", "died", "passed away", "during term", "nominee claim", "during policy"}),
        primary_clause_keys=("death_benefit", "death_claim_process"),
        supporting_clause_keys=("suicide_exclusion", "standard_exclusions", "simple_reversionary_bonus"),
    ),
    ScenarioPreset(
        id="life-loan-against-policy",
        label="Took a loan against the policy",
        policy_types=frozenset({PolicyType.LIFE}),
        keywords=frozenset({"loan", "borrow", "policy loan", "advance against policy", "loan against"}),
        primary_clause_keys=("surrender_value", "paid_up_value"),
        supporting_clause_keys=("grace_period",),
    ),
    ScenarioPreset(
        id="savings-surrender-year-3",
        label="Cancelled the policy in year three",
        policy_types=frozenset({PolicyType.SAVINGS}),
        keywords=frozenset(
            {
                "surrender",
                "exit early",
                "stop policy",
                "cancel policy",
                "cancelled",
                "year 3",
                "year three",
                "third year",
            }
        ),
        primary_clause_keys=("surrender_charges", "lock_in_period"),
        supporting_clause_keys=("guaranteed_maturity", "free_look"),
    ),
    ScenarioPreset(
        id="savings-maturity-end",
        label="Held the policy till maturity",
        policy_types=frozenset({PolicyType.SAVINGS}),
        keywords=frozenset(
            {"maturity", "end of term", "policy ends", "full term", "complete term", "held till maturity"}
        ),
        primary_clause_keys=("guaranteed_maturity", "illustrated_maturity"),
        supporting_clause_keys=("death_benefit", "guaranteed_irr"),
    ),
    ScenarioPreset(
        id="savings-partial-withdrawal",
        label="Took money out in year five",
        policy_types=frozenset({PolicyType.SAVINGS}),
        keywords=frozenset(
            {
                "partial withdrawal",
                "withdraw part",
                "take out money",
                "took money out",
                "year 5",
                "year five",
                "fifth year",
                "mid term cash",
            }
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
