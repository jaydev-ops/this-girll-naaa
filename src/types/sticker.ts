export type StickerCategory = 'chaotic' | 'wholesome' | 'funny' | 'dramatic';

export type StickerRarity = 'common' | 'rare' | 'legendary';

export type StickerAnimationStyle = 'pop' | 'bounce' | 'float' | 'spin-drop' | 'peek';

/**
 * Metadata for a single sticker asset stored in public/stickers/.
 */
export interface StickerItem {
  id: string;
  src: string;
  alt: string;
  category: StickerCategory;
  rarity?: StickerRarity;
  animationStyle?: StickerAnimationStyle;
  durationMs?: number;
  tags?: string[];
}

/**
 * Runtime instance of a sticker currently displayed on screen.
 */
export interface ActiveSticker {
  instanceId: number;
  sticker: StickerItem;
  xPercent: number;
  yPercent: number;
  scale: number;
  rotateDeg: number;
  animationStyle: StickerAnimationStyle;
  durationMs: number;
  delayMs: number;
}
