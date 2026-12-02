/**
 * Returns a uniformly random integer in [0, maxExclusive).
 * Uses crypto.getRandomValues with rejection sampling to avoid modulo bias,
 * falling back to Math.random when Web Crypto is unavailable.
 */
function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;

  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const range = 0x1_0000_0000;
    const limit = range - (range % maxExclusive);
    const buffer = new Uint32Array(1);
    let value: number;
    do {
      globalThis.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % maxExclusive;
  }

  return Math.floor(Math.random() * maxExclusive);
}

/**
 * Returns a new array containing all elements of `items` in an unbiased
 * Fisher-Yates shuffled order. Does not mutate the input array.
 */
export function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
