export type PolicyType = 'health' | 'term' | 'life' | 'savings';

export type Classification = 'covered' | 'excluded' | 'conditional' | 'neutral';

export type WeighingSide = 'gives' | 'withholds' | 'costs';

export interface Citation {
  page: number;
  span: string;
  excerpt: string;
}

export interface GroundedField {
  key: string;
  value: string | null;
  decode: string;
  classification: Classification;
  citation: Citation | null;
  unknown: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  clause_keys: string[];
}

export interface WeighingRow {
  side: WeighingSide;
  label: string;
  field_key: string;
}

export interface CalculatorSpec {
  id: string;
  label: string;
  formula_id: string;
  inputs_from_fields: string[];
  description: string;
}

export interface PolicyIdentity {
  id: string;
  policy_type: PolicyType;
  insurer: string;
  plan_name: string;
  uin: string | null;
  catalog_version: string;
  source_kind: 'catalog_prospectus' | 'uploaded_document';
  source_url: string;
  retrieved_at: string;
}

export interface PolicyDecode {
  identity: PolicyIdentity;
  illustrative_note: string;
  chapters: Chapter[];
  clauses: Record<string, GroundedField>;
  weighing: WeighingRow[];
  calculators: CalculatorSpec[];
}

export interface CatalogSummary {
  id: string;
  policy_type: PolicyType;
  insurer: string;
  plan_name: string;
  uin: string | null;
}

export interface CatalogListResponse {
  items: CatalogSummary[];
}

export const POLICY_TYPE_LABELS: Record<PolicyType, string> = {
  health: 'Health',
  term: 'Term',
  life: 'Life',
  savings: 'Savings',
};

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  covered: 'Covered',
  excluded: 'Not covered',
  conditional: 'Conditional',
  neutral: 'Information',
};

export const WEIGHING_LABELS: Record<WeighingSide, string> = {
  gives: 'What it gives',
  withholds: 'What it withholds',
  costs: 'What it costs',
};

export type ClaimVerdict = 'covered' | 'excluded' | 'conditional' | 'insufficient_info';

export interface ClaimClauseRef {
  clause_key: string;
  role: 'primary' | 'supporting' | 'counter';
}

export interface ScenarioPresetSummary {
  id: string;
  label: string;
}

export interface ClaimSimulatorResponse {
  verdict: ClaimVerdict;
  summary: string;
  explanation: string;
  clause_refs: ClaimClauseRef[];
  preset_id: string | null;
  engine: 'rules' | 'gemini';
  disclaimer: string;
}

export const CLAIM_VERDICT_LABELS: Record<ClaimVerdict, string> = {
  covered: 'Likely covered',
  excluded: 'Likely excluded',
  conditional: 'Conditional',
  insufficient_info: 'Need more detail',
};
