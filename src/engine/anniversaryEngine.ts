import { fisherYatesShuffle } from './shuffle';

export interface AnniversaryMessage {
  id: string;
  text: string;
}

export interface AnniversaryDeckState {
  version: number;
  cycleKey: string;
  deckOrder: string[];
  cursor: number;
  lastMessageId: string | null;
}

export interface AnniversarySnapshot {
  currentMessage: AnniversaryMessage | null;
  remainingInDeck: number;
  deckSize: number;
  cycleKey: string;
}

export interface AnniversaryEngine {
  getSnapshot: () => AnniversarySnapshot;
  nextMessage: () => AnniversarySnapshot;
}

export const ANNIVERSARY_STORAGE_KEY = 'prapti_exe_anniversary_state_v1';
const ANNIVERSARY_SCHEMA_VERSION = 1;

function getStorage(): Storage | null {
  try {
    if (typeof globalThis.localStorage === 'undefined') return null;
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

function loadState(
  validIds: ReadonlySet<string>,
  cycleKey: string,
): AnniversaryDeckState | null {
  const storage = getStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(ANNIVERSARY_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AnniversaryDeckState>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      parsed.version !== ANNIVERSARY_SCHEMA_VERSION ||
      parsed.cycleKey !== cycleKey ||
      !Array.isArray(parsed.deckOrder) ||
      parsed.deckOrder.length !== validIds.size ||
      typeof parsed.cursor !== 'number' ||
      !Number.isInteger(parsed.cursor) ||
      parsed.cursor < 0 ||
      parsed.cursor > parsed.deckOrder.length
    ) {
      return null;
    }

    const seen = new Set<string>();
    for (const id of parsed.deckOrder) {
      if (typeof id !== 'string' || !validIds.has(id) || seen.has(id)) {
        return null;
      }
      seen.add(id);
    }

    return {
      version: ANNIVERSARY_SCHEMA_VERSION,
      cycleKey,
      deckOrder: parsed.deckOrder,
      cursor: parsed.cursor,
      lastMessageId:
        typeof parsed.lastMessageId === 'string' && validIds.has(parsed.lastMessageId)
          ? parsed.lastMessageId
          : null,
    };
  } catch {
    return null;
  }
}

function saveState(state: AnniversaryDeckState): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(ANNIVERSARY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode errors
  }
}

/**
 * Isolated shuffle-bag engine for monthly anniversary messages.
 * Guarantees no repeats within a 100-message cycle and resets automatically
 * when a new monthly anniversary cycleKey begins.
 */
export function createAnniversaryEngine(
  messages: readonly AnniversaryMessage[],
  cycleKey: string,
): AnniversaryEngine {
  const map = new Map<string, AnniversaryMessage>();
  const allIds: string[] = [];

  for (const msg of messages) {
    if (!map.has(msg.id)) {
      map.set(msg.id, msg);
      allIds.push(msg.id);
    }
  }

  const validIds = new Set(allIds);
  const deckSize = allIds.length;

  const createFreshState = (): AnniversaryDeckState => ({
    version: ANNIVERSARY_SCHEMA_VERSION,
    cycleKey,
    deckOrder: fisherYatesShuffle(allIds),
    cursor: 0,
    lastMessageId: null,
  });

  let state = loadState(validIds, cycleKey) ?? createFreshState();
  if (deckSize > 0) {
    saveState(state);
  }

  const buildSnapshot = (): AnniversarySnapshot => ({
    currentMessage: state.lastMessageId ? (map.get(state.lastMessageId) ?? null) : null,
    remainingInDeck: Math.max(0, state.deckOrder.length - state.cursor),
    deckSize,
    cycleKey,
  });

  const nextMessage = (): AnniversarySnapshot => {
    if (deckSize === 0) return buildSnapshot();

    if (state.cursor >= state.deckOrder.length) {
      state = createFreshState();
    }

    const nextId = state.deckOrder[state.cursor];
    state = {
      ...state,
      cursor: state.cursor + 1,
      lastMessageId: nextId,
    };

    saveState(state);
    return buildSnapshot();
  };

  return {
    getSnapshot: buildSnapshot,
    nextMessage,
  };
}
