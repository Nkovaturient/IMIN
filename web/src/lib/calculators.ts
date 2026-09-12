import type { PolicyDecode } from '@/types/policy-decode';
import { formatInr, parseDays, parseInr, parseMonths, parsePercent, parseYears } from '@/lib/utils';

export interface CalculatorResult {
  id: string;
  label: string;
  lines: string[];
  disclaimer: string;
}

const DISCLAIMER =
  'For understanding this document only — not financial advice, not a recommendation to buy or hold any product.';

function getClauseValue(decode: PolicyDecode, key: string): string | null {
  return decode.clauses[key]?.value ?? null;
}

function annualPremiumTimesYears(decode: PolicyDecode, years: number): CalculatorResult {
  const premium = parseInr(getClauseValue(decode, 'premium_illustrative'));
  const lines: string[] = [];
  if (premium == null) {
    lines.push('Premium illustration not available in this document.');
  } else {
    lines.push(`Illustrative annual premium: ${formatInr(premium)}`);
    lines.push(`Over ${years} years: ${formatInr(premium * years)} total outlay`);
  }
  return {
    id: 'premium_outlay',
    label: 'Total premium over policy term',
    lines,
    disclaimer: DISCLAIMER,
  };
}

function premiumPayingTermOutlay(decode: PolicyDecode): CalculatorResult {
  const premium = parseInr(getClauseValue(decode, 'premium_illustrative'));
  const years =
    parseYears(getClauseValue(decode, 'premium_paying_term')) ??
    parseYears(getClauseValue(decode, 'policy_term')) ??
    10;
  const lines: string[] = [];
  if (premium == null) {
    lines.push('Premium illustration not available.');
  } else {
    lines.push(`Illustrative annual premium: ${formatInr(premium)}`);
    lines.push(`Premium-paying term: ${years} years`);
    lines.push(`Total outlay: ${formatInr(premium * years)}`);
  }
  return {
    id: 'premium_outlay',
    label: 'Total premium outlay',
    lines,
    disclaimer: DISCLAIMER,
  };
}

function roomRentVsBill(decode: PolicyDecode, exampleBill: number): CalculatorResult {
  const sumInsured = parseInr(getClauseValue(decode, 'sum_insured')) ?? 500000;
  const capPerDay = Math.round(sumInsured * 0.01);
  const exampleRoomPerDay = Math.round(exampleBill * 0.15);
  const ratio = Math.min(1, capPerDay / Math.max(exampleRoomPerDay, 1));
  const adjustedPayout = Math.round(exampleBill * ratio);
  return {
    id: 'room_rent_cap',
    label: 'Room rent cap vs example bill',
    lines: [
      `Illustrative sum insured: ${formatInr(sumInsured)}`,
      `Document room-rent cap (1% of SI): ${formatInr(capPerDay)} / day`,
      `Example hospital bill: ${formatInr(exampleBill)}`,
      `If room rent exceeds cap, proportionate deduction may reduce payout to about ${formatInr(adjustedPayout)}`,
    ],
    disclaimer: DISCLAIMER,
  };
}

function waitingTimeline(decode: PolicyDecode): CalculatorResult {
  const initial = parseDays(getClauseValue(decode, 'initial_waiting'));
  const ped = parseMonths(getClauseValue(decode, 'ped_waiting'));
  const specific = parseMonths(getClauseValue(decode, 'specific_disease_waiting'));
  const lines = [
    initial != null ? `Initial waiting: ${initial} days (illness)` : 'Initial waiting: see document',
    ped != null ? `Pre-existing diseases: ${ped} months` : 'Pre-existing waiting: see document',
    specific != null ? `Specific diseases: ${specific} months` : 'Specific disease waiting: see document',
  ];
  return {
    id: 'waiting_timeline',
    label: 'Waiting period timeline',
    lines,
    disclaimer: DISCLAIMER,
  };
}

function sumAssuredVsPremiums(decode: PolicyDecode, years: number): CalculatorResult {
  const cover = parseInr(getClauseValue(decode, 'sum_assured'));
  const premium = parseInr(getClauseValue(decode, 'premium_illustrative'));
  const lines: string[] = [];
  if (cover != null) lines.push(`Illustrative sum assured: ${formatInr(cover)}`);
  if (premium != null) lines.push(`Total premiums over ${years} years: ${formatInr(premium * years)}`);
  if (cover != null && premium != null) {
    lines.push(`Cover is ${Math.round(cover / (premium * years))}× total premiums in this example`);
  }
  return {
    id: 'cover_ratio',
    label: 'Cover vs total premiums paid',
    lines,
    disclaimer: DISCLAIMER,
  };
}

function bonusAccumulation(decode: PolicyDecode): CalculatorResult {
  const sumAssured = parseInr(getClauseValue(decode, 'sum_assured')) ?? 0;
  const bonusRate = parseInr(getClauseValue(decode, 'bonus_illustrative'));
  const perThousand = bonusRate != null && sumAssured > 0 ? (bonusRate / 1000) * sumAssured : null;
  const lines = [
    `Illustrative sum assured: ${formatInr(sumAssured)}`,
    perThousand != null
      ? `If ₹45 per ₹1,000 SA bonus declared each year, one year adds about ${formatInr(perThousand)}`
      : 'Bonus rate shown in document is illustrative and not guaranteed.',
  ];
  return {
    id: 'bonus_estimate',
    label: 'Illustrative bonus accumulation',
    lines,
    disclaimer: DISCLAIMER,
  };
}

function savingsIrr(decode: PolicyDecode): CalculatorResult {
  const premium = parseInr(getClauseValue(decode, 'premium_illustrative'));
  const maturity = parseInr(getClauseValue(decode, 'guaranteed_maturity'));
  const term = parseYears(getClauseValue(decode, 'policy_term')) ?? 15;
  const guaranteedIrr = parsePercent(getClauseValue(decode, 'guaranteed_irr'));
  const illustratedIrr = parsePercent(getClauseValue(decode, 'illustrated_irr'));
  const lines = [
    premium != null ? `Illustrative annual premium: ${formatInr(premium)}` : 'Premium: see document',
    maturity != null ? `Guaranteed maturity (illustrative): ${formatInr(maturity)}` : 'Maturity: see document',
    `Policy term: ${term} years`,
    guaranteedIrr != null ? `Guaranteed IRR in document: ${guaranteedIrr}% p.a.` : '',
    illustratedIrr != null ? `Illustrated IRR at higher scenario: ${illustratedIrr}% p.a. (not guaranteed)` : '',
  ].filter(Boolean);
  return {
    id: 'guaranteed_irr_calc',
    label: 'Guaranteed return illustration',
    lines,
    disclaimer: DISCLAIMER,
  };
}

function illustrativeCover(decode: PolicyDecode, years: number): CalculatorResult {
  const cover = parseInr(getClauseValue(decode, 'sum_assured'));
  const premium = parseInr(getClauseValue(decode, 'premium_illustrative'));
  const lines = [
    cover != null ? `Illustrative cover amount in document: ${formatInr(cover)}` : 'Cover: see document',
    premium != null ? `Illustrative annual premium: ${formatInr(premium)}` : 'Premium: see document',
    `Example over ${years} years — this shows what the document states, not what you personally need.`,
  ];
  return {
    id: 'illustrative_cover',
    label: 'Illustrative cover example',
    lines,
    disclaimer: DISCLAIMER,
  };
}

export interface CalculatorInputs {
  policyYears: number;
  exampleHospitalBill: number;
}

export function runCalculators(decode: PolicyDecode, inputs: CalculatorInputs): CalculatorResult[] {
  const results: CalculatorResult[] = [];
  const formulaIds = new Set(decode.calculators.map((c) => c.formula_id));

  if (formulaIds.has('annual_premium_times_years')) {
    results.push(annualPremiumTimesYears(decode, inputs.policyYears));
  }
  if (formulaIds.has('premium_paying_term_outlay')) {
    results.push(premiumPayingTermOutlay(decode));
  }
  if (formulaIds.has('room_rent_vs_bill')) {
    results.push(roomRentVsBill(decode, inputs.exampleHospitalBill));
  }
  if (formulaIds.has('waiting_timeline')) {
    results.push(waitingTimeline(decode));
  }
  if (formulaIds.has('sum_assured_vs_premiums')) {
    results.push(sumAssuredVsPremiums(decode, inputs.policyYears));
  }
  if (formulaIds.has('bonus_accumulation')) {
    results.push(bonusAccumulation(decode));
  }
  if (formulaIds.has('savings_irr')) {
    results.push(savingsIrr(decode));
  }
  if (formulaIds.has('illustrative_cover')) {
    results.push(illustrativeCover(decode, inputs.policyYears));
  }

  return results;
}
