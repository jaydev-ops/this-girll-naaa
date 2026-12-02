/**
 * Content category for PRAPTI.EXE responses.
 */
export type ResponseCategory = string;

/**
 * Schema for a single pre-written, individually authored response.
 */
export interface ResponseItem {
  /** Globally unique response identifier (e.g., "R0001"). */
  id: string;
  /** Content category. */
  category: ResponseCategory;
  /** Globally unique identifier for the joke's underlying comedic idea. */
  premiseId: string;
  /** Complete, pre-written response text. */
  text: string;
}

/**
 * Persisted shuffle-bag state stored in localStorage.
 */
export interface DeckState {
  /** Schema version for safe migrations and invalid-state handling. */
  version: number;
  /** Signature of the response library so expansions safely re-initialize the deck. */
  librarySignature: string;
  /** Ordered list of response IDs in the current shuffled deck. */
  deckOrder: string[];
  /** Index of the next unseen response in `deckOrder`. */
  cursor: number;
  /** Current shuffle cycle (1-indexed). */
  cycleNumber: number;
  /** Cumulative number of button presses across all cycles. */
  totalClicks: number;
  /** ID of the most recently displayed response, if any. */
  lastResponseId: string | null;
}

/**
 * Persisted user preferences stored in localStorage.
 */
export interface UserPreferences {
  soundEnabled: boolean;
}

/**
 * Operational status of the client-side response system.
 */
export type SystemStatus = 'BOOTING' | 'STANDBY' | 'DISPATCHING' | 'ACTIVE' | 'EMPTY_LIBRARY' | 'ERROR';
