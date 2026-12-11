/**
 * Relationship start date used to compute elapsed monthly anniversaries.
 * 2026-05-11 -> 2026-12-11 = 7 months of us (Sequence #1).
 */
export const ANNIVERSARY_START_DATE = {
  year: 2026,
  month: 5,
  day: 11,
} as const;

/**
 * Elapsed months corresponding to Letter #1 in the monthly sequence.
 * 7 months -> Letter 1, 8 months -> Letter 2, ..., 106 months -> Letter 100.
 */
export const FIRST_LETTER_MONTH = 7;

export const ANNIVERSARY_TIMEZONE = 'Asia/Kolkata';

export interface CalendarDateParts {
  year: number;
  month: number;
  day: number;
}

export interface AnniversaryLetter {
  id: string;
  sequenceNumber: number;
  text: string;
}

/**
 * Extracts year, month (1-12), and day (1-31) in Asia/Kolkata timezone.
 * Returns null if date detection fails.
 */
export function getKolkataDateParts(now: Date = new Date()): CalendarDateParts | null {
  try {
    if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
      return null;
    }

    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: ANNIVERSARY_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    const formatted = formatter.format(now); // YYYY-MM-DD
    const match = formatted.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;

    return {
      year: Number.parseInt(match[1], 10),
      month: Number.parseInt(match[2], 10),
      day: Number.parseInt(match[3], 10),
    };
  } catch {
    return null;
  }
}

/**
 * Calculates elapsed calendar months since ANNIVERSARY_START_DATE.
 */
export function getElapsedMonths(now: Date = new Date()): number {
  const parts = getKolkataDateParts(now);
  if (!parts) return 0;

  return Math.max(
    0,
    (parts.year - ANNIVERSARY_START_DATE.year) * 12 +
      (parts.month - ANNIVERSARY_START_DATE.month),
  );
}

/**
 * Returns the 1-indexed predetermined sequence number for the current 11th,
 * or null if today is not the 11th or is before FIRST_LETTER_MONTH.
 */
export function getAnniversarySequenceNumber(now: Date = new Date()): number | null {
  const parts = getKolkataDateParts(now);
  if (!parts || parts.day !== ANNIVERSARY_START_DATE.day) return null;

  const elapsed =
    (parts.year - ANNIVERSARY_START_DATE.year) * 12 +
    (parts.month - ANNIVERSARY_START_DATE.month);

  const seq = elapsed - FIRST_LETTER_MONTH + 1;
  return seq >= 1 ? seq : null;
}

/**
 * Returns true on the 11th of every month in Asia/Kolkata timezone
 * (when a valid predetermined letter exists for that month, or on any 11th >= FIRST_LETTER_MONTH).
 * Safely falls back to false on any date detection failure.
 */
export function isAnniversaryToday(now: Date = new Date()): boolean {
  return getAnniversarySequenceNumber(now) !== null;
}

/**
 * Builds the dynamic monthly anniversary headline (e.g., "7 months of us").
 */
export function getAnniversaryHeadline(now: Date = new Date()): string {
  const months = getElapsedMonths(now);
  if (months <= 0) return 'happy anniversary my love ❤️';
  return `${months} ${months === 1 ? 'month' : 'months'} of us`;
}

/**
 * Deterministically selects the single predetermined letter for today's 11th.
 * Returns null outside the 11th or once all letters in the library have been exhausted,
 * allowing graceful fallback to normal quote mode.
 */
export function getMonthlyAnniversaryLetter(
  letters: readonly AnniversaryLetter[],
  now: Date = new Date(),
): { headline: string; letter: AnniversaryLetter } | null {
  const seq = getAnniversarySequenceNumber(now);
  if (seq === null) return null;

  const letter = letters.find((item) => item.sequenceNumber === seq);
  if (!letter || !letter.text || letter.text.trim().length === 0) {
    return null;
  }

  return {
    headline: getAnniversaryHeadline(now),
    letter,
  };
}
