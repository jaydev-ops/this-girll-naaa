import type { ActiveSticker, StickerAnimationStyle, StickerItem } from '../types/sticker';
import { fisherYatesShuffle } from './shuffle';

export const MAX_ACTIVE_STICKERS = 12;

const ANIMATION_STYLES: readonly StickerAnimationStyle[] = [
  'pop',
  'bounce',
  'float',
  'spin-drop',
  'peek',
];

const DEFAULT_DURATION_MS = 2800;

/**
 * Generates a peripheral coordinate inside safe viewport bounds,
 * biased toward outer bands so the centered button and response text stay readable.
 */
function pickSafePosition(): { xPercent: number; yPercent: number } {
  const band = Math.random();

  if (band < 0.35) {
    // Top band
    return {
      xPercent: 12 + Math.random() * 76,
      yPercent: 8 + Math.random() * 14,
    };
  }
  if (band < 0.65) {
    // Bottom band
    return {
      xPercent: 12 + Math.random() * 76,
      yPercent: 78 + Math.random() * 14,
    };
  }
  if (band < 0.825) {
    // Left edge band
    return {
      xPercent: 8 + Math.random() * 12,
      yPercent: 20 + Math.random() * 60,
    };
  }
  // Right edge band
  return {
    xPercent: 80 + Math.random() * 12,
    yPercent: 20 + Math.random() * 60,
  };
}

export interface StickerEngine {
  hasStickers: () => boolean;
  spawnSingle: () => ActiveSticker[];
  spawnBurst: (count?: number) => ActiveSticker[];
  maybeTriggerForClick: (totalClicks: number) => ActiveSticker[];
  markBroken: (stickerId: string) => void;
  preloadUpcoming: (lookahead?: number) => void;
}

/**
 * Creates a shuffle-bag sticker engine that cycles through stickers
 * without repeating until the pool is exhausted.
 */
export function createStickerEngine(stickers: readonly StickerItem[]): StickerEngine {
  const pool = [...stickers];
  const brokenIds = new Set<string>();
  const preloadedSrcs = new Set<string>();

  let deck: StickerItem[] = pool.length > 0 ? fisherYatesShuffle(pool) : [];
  let cursor = 0;
  let nextInstanceId = 1;

  const getAvailablePool = () => pool.filter((s) => !brokenIds.has(s.id));

  const drawNextSticker = (): StickerItem | null => {
    const available = getAvailablePool();
    if (available.length === 0) return null;

    let attempts = 0;
    while (attempts <= deck.length + 1) {
      if (cursor >= deck.length) {
        deck = fisherYatesShuffle(available);
        cursor = 0;
      }
      const candidate = deck[cursor];
      cursor += 1;
      if (candidate && !brokenIds.has(candidate.id)) {
        return candidate;
      }
      attempts += 1;
    }

    return null;
  };

  const preloadUpcoming = (lookahead = 3): void => {
    if (typeof Image === 'undefined') return;
    const available = getAvailablePool();
    if (available.length === 0) return;

    if (cursor >= deck.length) {
      deck = fisherYatesShuffle(available);
      cursor = 0;
    }

    for (let i = 0; i < lookahead && cursor + i < deck.length; i += 1) {
      const item = deck[cursor + i];
      if (!item || brokenIds.has(item.id) || preloadedSrcs.has(item.src)) continue;
      preloadedSrcs.add(item.src);
      const img = new Image();
      img.src = item.src;
    }
  };

  const toActiveSticker = (sticker: StickerItem, delayMs = 0): ActiveSticker => {
    const { xPercent, yPercent } = pickSafePosition();
    const animationStyle =
      sticker.animationStyle ??
      ANIMATION_STYLES[Math.floor(Math.random() * ANIMATION_STYLES.length)];

    return {
      instanceId: nextInstanceId++,
      sticker,
      xPercent,
      yPercent,
      scale: 0.85 + Math.random() * 0.3,
      rotateDeg: Math.round((Math.random() - 0.5) * 38),
      animationStyle,
      durationMs: sticker.durationMs ?? DEFAULT_DURATION_MS,
      delayMs,
    };
  };

  const spawnSingle = (): ActiveSticker[] => {
    const item = drawNextSticker();
    if (!item) return [];
    preloadUpcoming(3);
    return [toActiveSticker(item, 0)];
  };

  const spawnBurst = (count = 6): ActiveSticker[] => {
    const availableCount = getAvailablePool().length;
    if (availableCount === 0) return [];

    const actualCount = Math.min(count, MAX_ACTIVE_STICKERS);
    const spawned: ActiveSticker[] = [];

    for (let i = 0; i < actualCount; i += 1) {
      const item = drawNextSticker();
      if (!item) break;
      spawned.push(toActiveSticker(item, i * 95));
    }

    preloadUpcoming(3);
    return spawned;
  };

  const maybeTriggerForClick = (totalClicks: number): ActiveSticker[] => {
    if (getAvailablePool().length === 0) return [];

    // Milestone burst every 15th click
    if (totalClicks > 0 && totalClicks % 15 === 0) {
      return spawnBurst(6);
    }

    // Ambient single sticker (~22% chance)
    if (Math.random() < 0.22) {
      return spawnSingle();
    }

    return [];
  };

  const markBroken = (stickerId: string): void => {
    brokenIds.add(stickerId);
  };

  return {
    hasStickers: () => getAvailablePool().length > 0,
    spawnSingle,
    spawnBurst,
    maybeTriggerForClick,
    markBroken,
    preloadUpcoming,
  };
}
