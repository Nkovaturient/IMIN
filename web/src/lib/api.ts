import type {
  CatalogListResponse,
  ClaimSimulatorResponse,
  PolicyDecode,
  PolicyType,
  ScenarioPresetSummary,
} from '@/types/policy-decode';
import { parseUploadErrorResponse, UploadDecodeError } from '@/lib/upload-errors';

const API_BASE = process.env.NEXT_PUBLIC_IMIN_API_URL ?? 'http://127.0.0.1:8000';

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: 'no-store', ...init });
  if (!res.ok) {
    let detail = `API ${path} failed: ${res.status}`;
    try {
      const body = (await res.json()) as unknown;
      if (path === '/decode/upload') {
        throw parseUploadErrorResponse(body, res.status);
      }
      if (body && typeof body === 'object' && 'detail' in body) {
        const raw = (body as { detail?: unknown }).detail;
        if (typeof raw === 'string') detail = raw;
        else if (raw && typeof raw === 'object' && 'message' in raw) {
          detail = String((raw as { message?: string }).message);
        }
      }
    } catch (error) {
      if (error instanceof UploadDecodeError) throw error;
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export function getApiBase(): string {
  return API_BASE;
}

export async function fetchCatalog(): Promise<CatalogListResponse> {
  return fetchJson<CatalogListResponse>('/catalog');
}

export async function fetchPolicyDecode(planId: string): Promise<PolicyDecode> {
  return fetchJson<PolicyDecode>(`/catalog/${planId}`);
}

export async function uploadPolicyDecode(
  policyType: PolicyType,
  file: File,
): Promise<PolicyDecode> {
  const form = new FormData();
  form.append('policy_type', policyType);
  form.append('file', file);
  return fetchJson<PolicyDecode>('/decode/upload', {
    method: 'POST',
    body: form,
  });
}

export async function fetchScenarioPresets(
  policyType: PolicyType,
): Promise<ScenarioPresetSummary[]> {
  return fetchJson<ScenarioPresetSummary[]>(`/simulate/presets?policy_type=${policyType}`);
}

export async function simulateClaimScenario(
  decode: PolicyDecode,
  scenario: string,
  presetId?: string | null,
): Promise<ClaimSimulatorResponse> {
  return fetchJson<ClaimSimulatorResponse>('/simulate/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      decode,
      scenario,
      preset_id: presetId ?? null,
    }),
  });
}
