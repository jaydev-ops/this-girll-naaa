import type { DeckState, ResponseItem, SystemStatus } from '../types/response';
import { fisherYatesShuffle } from './shuffle';
import {
  DECK_SCHEMA_VERSION,
  computeLibrarySignature,
  loadDeckState,
  saveDeckState,
} from './storage';

export interface EngineSnapshot {
  currentResponse: ResponseItem | null;
  totalClicks: number;
  remainingInDeck: number;
  deckSize: number;
  cycleNumber: number;
  status: SystemStatus;
}

export interface ResponseEngine {
  getSnapshot: () => EngineSnapshot;
  nextResponse: () => EngineSnapshot;
  resetDeck: () => EngineSnapshot;
}

/**
 * Creates a shuffle-bag response engine backed by Fisher-Yates shuffling
 * and localStorage persistence. Guarantees zero repeats within a cycle.
 */
export function createResponseEngine(responses: readonly ResponseItem[]): ResponseEngine {
  const responseMap = new Map<string, ResponseItem>();
  const allIds: string[] = [];

  for (const item of responses) {
    if (!responseMap.has(item.id)) {
      responseMap.set(item.id, item);
      allIds.push(item.id);
    }
  }

  const validIds = new Set(allIds);
  const deckSize = allIds.length;
  const librarySignature = computeLibrarySignature(responses);

  const createFreshState = (totalClicks: number, cycleNumber: number): DeckState => ({
    version: DECK_SCHEMA_VERSION,
    librarySignature,
    deckOrder: fisherYatesShuffle(allIds),
    cursor: 0,
    cycleNumber,
    totalClicks,
    lastResponseId: null,
  });

  const { state: loadedState, preservedTotalClicks } = loadDeckState(validIds, librarySignature);
  let state: DeckState = loadedState ?? createFreshState(preservedTotalClicks, 1);

  if (deckSize > 0 && !loadedState) {
    saveDeckState(state);
  }

  const buildSnapshot = (): EngineSnapshot => {
    if (deckSize === 0) {
      return {
        currentResponse: null,
        totalClicks: state.totalClicks,
        remainingInDeck: 0,
        deckSize: 0,
        cycleNumber: 1,
        status: 'EMPTY_LIBRARY',
      };
    }

    const currentResponse = state.lastResponseId
      ? (responseMap.get(state.lastResponseId) ?? null)
      : null;

    return {
      currentResponse,
      totalClicks: state.totalClicks,
      remainingInDeck: Math.max(0, state.deckOrder.length - state.cursor),
      deckSize,
      cycleNumber: state.cycleNumber,
      status: currentResponse ? 'ACTIVE' : 'STANDBY',
    };
  };

  const nextResponse = (): EngineSnapshot => {
    if (deckSize === 0) {
      return buildSnapshot();
    }

    if (state.cursor >= state.deckOrder.length) {
      state = createFreshState(state.totalClicks, state.cycleNumber + 1);
    }

    const nextId = state.deckOrder[state.cursor];
    state = {
      ...state,
      cursor: state.cursor + 1,
      totalClicks: state.totalClicks + 1,
      lastResponseId: nextId,
    };

    saveDeckState(state);
    return buildSnapshot();
  };

  const resetDeck = (): EngineSnapshot => {
    state = createFreshState(0, 1);
    if (deckSize > 0) {
      saveDeckState(state);
    }
    return buildSnapshot();
  };

  return {
    getSnapshot: buildSnapshot,
    nextResponse,
    resetDeck,
  };
}
