/**
 * Relationship start date used to compute elapsed monthly anniversaries.
 * 2026-05-11 -> 2026-12-11 = 7 months of us.
 */
export const ANNIVERSARY_START_DATE = {
  year: 2026,
  month: 5,
  day: 11,
} as const;

export const ANNIVERSARY_TIMEZONE = 'Asia/Kolkata';

export interface CalendarDateParts {
  year: number;
  month: number;
  day: number;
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
 * Returns true on the 11th of every month in Asia/Kolkata timezone
 * (on or after the configured relationship start date).
 * Safely falls back to false on any date detection failure.
 */
export function isAnniversaryToday(now: Date = new Date()): boolean {
  const parts = getKolkataDateParts(now);
  if (!parts) return false;
  if (parts.day !== ANNIVERSARY_START_DATE.day) return false;

  const elapsed =
    (parts.year - ANNIVERSARY_START_DATE.year) * 12 +
    (parts.month - ANNIVERSARY_START_DATE.month);

  return elapsed >= 0;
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
 * Builds the dynamic monthly anniversary headline (e.g., "7 months of us").
 */
export function getAnniversaryHeadline(now: Date = new Date()): string {
  const months = getElapsedMonths(now);
  if (months <= 0) return 'happy anniversary my love ❤️';
  return `${months} ${months === 1 ? 'month' : 'months'} of us`;
}

/**
 * Returns a unique cycle key for the current monthly anniversary (e.g., "2026-12-11"),
 * used to reset the 100-message shuffle bag when a new month's 11th begins.
 */
export function getAnniversaryCycleKey(now: Date = new Date()): string {
  const parts = getKolkataDateParts(now);
  if (!parts) return 'fallback';
  const mm = String(parts.month).padStart(2, '0');
  const dd = String(parts.day).padStart(2, '0');
  return `${parts.year}-${mm}-${dd}`;
}
