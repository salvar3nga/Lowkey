import type { Admission } from '../shared/protocol';
import { codeFromSearch } from './invite';

const STORAGE_KEY = 'lowkey.admission';

export function saveIdentity(admission: Admission) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(admission));
}

export function forgetIdentity() {
  localStorage.removeItem(STORAGE_KEY);
}

// Only the room in the address bar counts, so an invite to another room starts fresh.
export function restoreIdentity(): Admission | undefined {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return undefined;
  const admission = JSON.parse(stored) as Admission;
  return admission.code === codeFromSearch(location.search) ? admission : undefined;
}
