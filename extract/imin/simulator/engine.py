from __future__ import annotations

from imin.models.claim_simulator import ClaimSimulatorRequest, ClaimSimulatorResponse
from imin.simulator.gemini import gemini_verdict
from imin.simulator.rules import try_rules


def simulate_claim(request: ClaimSimulatorRequest) -> ClaimSimulatorResponse:
    scenario = request.scenario.strip()
    rules_result = try_rules(request.decode, scenario, request.preset_id)
    if rules_result is not None:
        return rules_result
    return gemini_verdict(request.decode, scenario)
