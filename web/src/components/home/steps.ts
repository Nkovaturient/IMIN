import type { PolicyType } from '@/types/policy-decode';

export const STEPS = [
  {
    key: '01',
    title: 'Pick or upload',
    body: 'Choose a plan from the catalog, or upload the policy you actually hold — digital PDF, scan, or a phone photo.',
  },
  {
    key: '02',
    title: 'Walk the chapters',
    body: 'The document is broken into chapters and clauses. Each one is marked covered, excluded or conditional, with the wording quoted.',
  },
  {
    key: '03',
    title: 'Weigh it, then ask what if',
    body: 'See how the numbers behave, then put your own situation to it and get a verdict grounded in the same clauses.',
  },
] as const;

export const POLICY_TYPE_ORDER: PolicyType[] = ['health', 'term', 'life', 'savings'];
