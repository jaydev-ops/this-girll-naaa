import type { DeckState, ResponseItem, UserPreferences } from '../types/response';

export const STORAGE_KEY = 'prapti_exe_deck_state_v1';
export const PREFS_STORAGE_KEY = 'prapti_exe_prefs_v1';
export const DECK_SCHEMA_VERSION = 1;

/**
 * Computes a deterministic signature for the current response library.
 * When the library is expanded or updated, the signature changes so the engine
 * safely initializes a new deck including all new entries.
 */
export function computeLibrarySignature(responses: readonly ResponseItem[]): string {
  const sortedIds = responses.map((r) => r.id).sort();
  let hash = 0x811c9dc5;
  for (const id of sortedIds) {
    for (let i = 0; i < id.length; i += 1) {
      hash ^= id.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    hash ^= 0x7c;
    hash = Math.imul(hash, 0x01000193);
  }
  return `${responses.length}:${(hash >>> 0).toString(16)}`;
}

function getStorage(): Storage | null {
  try {
    if (typeof globalThis.localStorage === 'undefined') return null;
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export interface LoadedDeckResult {
  state: DeckState | null;
  preservedTotalClicks: number;
}

/**
 * Loads persisted deck state from localStorage and validates it against the
 * current response library. Safely recovers from corrupted, missing, or
 * outdated data.
 */
export function loadDeckState(
  validIds: ReadonlySet<string>,
  librarySignature: string,
): LoadedDeckResult {
  const storage = getStorage();
  if (!storage) return { state: null, preservedTotalClicks: 0 };

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { state: null, preservedTotalClicks: 0 };

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { state: null, preservedTotalClicks: 0 };
    }

    const candidate = parsed as Partial<DeckState>;
    const preservedTotalClicks = isNonNegativeInt(candidate.totalClicks) ? candidate.totalClicks : 0;

    if (
      candidate.version !== DECK_SCHEMA_VERSION ||
      candidate.librarySignature !== librarySignature ||
      !Array.isArray(candidate.deckOrder) ||
      candidate.deckOrder.length !== validIds.size ||
      !isNonNegativeInt(candidate.cursor) ||
      candidate.cursor > candidate.deckOrder.length ||
      !isNonNegativeInt(candidate.cycleNumber) ||
      candidate.cycleNumber < 1
    ) {
      return { state: null, preservedTotalClicks };
    }

    const seen = new Set<string>();
    for (const id of candidate.deckOrder) {
      if (typeof id !== 'string' || !validIds.has(id) || seen.has(id)) {
        return { state: null, preservedTotalClicks };
      }
      seen.add(id);
    }

    const lastResponseId =
      typeof candidate.lastResponseId === 'string' && validIds.has(candidate.lastResponseId)
        ? candidate.lastResponseId
        : null;

    return {
      state: {
        version: DECK_SCHEMA_VERSION,
        librarySignature,
        deckOrder: candidate.deckOrder,
        cursor: candidate.cursor,
        cycleNumber: candidate.cycleNumber,
        totalClicks: preservedTotalClicks,
        lastResponseId,
      },
      preservedTotalClicks,
    };
  } catch {
    return { state: null, preservedTotalClicks: 0 };
  }
}

/**
 * Persists deck state to localStorage. Fails silently if storage is unavailable.
 */
export function saveDeckState(state: DeckState): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode errors
  }
}

/**
 * Clears persisted deck state from localStorage.
 */
export function clearDeckState(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Loads user preferences from localStorage. Defaults to sound muted.
 */
export function loadPreferences(): UserPreferences {
  const storage = getStorage();
  if (!storage) return { soundEnabled: false };
  try {
    const raw = storage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { soundEnabled: false };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : false,
    };
  } catch {
    return { soundEnabled: false };
  }
}

/**
 * Persists user preferences to localStorage.
 */
export function savePreferences(prefs: UserPreferences): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
