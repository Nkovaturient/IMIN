import type { PolicyDecode } from '@/types/policy-decode';

export const UPLOAD_DECODE_STORAGE_KEY = 'imin:last-upload-decode';

export function saveUploadDecode(decode: PolicyDecode): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(UPLOAD_DECODE_STORAGE_KEY, JSON.stringify(decode));
}

export function loadUploadDecode(): PolicyDecode | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(UPLOAD_DECODE_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PolicyDecode;
  } catch {
    return null;
  }
}

export function clearUploadDecode(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(UPLOAD_DECODE_STORAGE_KEY);
}
