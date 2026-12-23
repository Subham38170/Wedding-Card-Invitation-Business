import type { QuoteDraft } from '../types';

const DRAFT_STORAGE_KEY = 'vowelle_unfinished_quote_draft_v1';

export function saveDraft(draft: QuoteDraft): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or private-mode access errors gracefully.
  }
}

export function loadDraft(): QuoteDraft | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuoteDraft;
    if (!parsed || !parsed.customization?.suiteId || !parsed.quoteId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
