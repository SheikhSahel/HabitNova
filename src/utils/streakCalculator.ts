/**
 * Streak calculation utilities for the Smart Habit Tracker
 * Provides functions to calculate habit streaks and date key formatting
 */

/**
 * Converts a date to a standardized string key format (YYYY-MM-DD)
 * Defaults to today's date if no date provided
 * @param date - The date to convert (defaults to current date)
 * @returns A formatted date string as YYYY-MM-DD
 */
export const getLocalDateKey = (date: Date = new Date()): string => {
  const year: number = date.getFullYear();
  const month: string = String(date.getMonth() + 1).padStart(2, '0');
  const day: string = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Parses a date key string back into a Date object
 * @param dateKey - A date string in YYYY-MM-DD format
 * @returns A Date object at the start of that day (midnight)
 */
const parseDateKey = (dateKey: string): Date => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Calculates the current streak for a habit
 * A streak is broken if today or yesterday hasn't been completed
 * @param completedDates - Array of completed date strings in YYYY-MM-DD format
 * @param todayKey - Today's date key (defaults to current date)
 * @returns The number of consecutive days completed (0 if streak is broken)
 */
export const calculateStreak = (
  completedDates: string[] = [],
  todayKey: string = getLocalDateKey()
): number => {
  // Validate input
  if (!Array.isArray(completedDates) || completedDates.length === 0) {
    return 0;
  }

  // Convert to set for O(1) lookup
  const completedSet = new Set(completedDates);
  const today: string = todayKey;

  // Calculate yesterday's date key
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday: string = getLocalDateKey(yesterdayDate);

  // Determine starting point for streak calculation
  let startKey: string | null = null;
  if (completedSet.has(today)) {
    startKey = today;
  } else if (completedSet.has(yesterday)) {
    startKey = yesterday;
  } else {
    // Streak is broken - neither today nor yesterday completed
    return 0;
  }

  // Count consecutive days backwards from start key
  let streak = 0;
  // eslint-disable-next-line prefer-const
  let cursor: Date = parseDateKey(startKey);

  while (true) {
    const key: string = getLocalDateKey(cursor);
    if (!completedSet.has(key)) {
      break; // Streak ends at first missing day
    }

    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};
