/**
 * Target one-day anniversary date (local calendar date: December 11, 2026).
 * Outside this date, PRAPTI.EXE automatically uses its normal random-quote behaviour.
 */
export const ANNIVERSARY_DATE = {
  year: 2026,
  month: 12,
  day: 11,
} as const;

/**
 * Returns true only on the configured anniversary date in local time.
 * Falls back safely to false if date detection fails or produces an invalid Date.
 */
export function isAnniversaryToday(now: Date = new Date()): boolean {
  try {
    if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
      return false;
    }
    return (
      now.getFullYear() === ANNIVERSARY_DATE.year &&
      now.getMonth() + 1 === ANNIVERSARY_DATE.month &&
      now.getDate() === ANNIVERSARY_DATE.day
    );
  } catch {
    return false;
  }
}
