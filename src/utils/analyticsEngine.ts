/**
 * Analytics engine for building charts and analytics data
 * Provides utilities for trend analysis, weekly/monthly analytics
 */

import { eachDayOfInterval, format, parseISO, subDays } from 'date-fns';
import type { Habit } from '../types';

interface WeeklyDay {
  date: string;
  fullDate: string;
  count: number;
}

interface WeeklyAnalytics {
  weeklySeries: WeeklyDay[];
  weeklyConsistency: number;
  mostCompletedHabit: string;
  weakestHabit: string;
  longestStreak: number;
  dropOffDay: string;
}

interface MonthlySeries {
  date: string;
  count: number;
}

interface HeatmapData {
  date: string;
  label: string;
  count: number;
}

interface TrendComparison {
  lastWeekTotal: number;
  prevWeekTotal: number;
  delta: number;
  deltaPct: number;
  direction: 'up' | 'down';
}

/**
 * Generates date range for the last N days
 * @param days - Number of days to generate
 * @returns Array of Date objects for each day
 */
const buildDateRange = (days: number): Date[] => {
  const end = new Date();
  const start = subDays(end, days - 1);
  return eachDayOfInterval({ start, end });
};

/**
 * Converts a Date object to YYYY-MM-DD format
 * @param date - The date to convert
 * @returns Formatted date string
 */
const toDateKey = (date: Date): string => format(date, 'yyyy-MM-dd');

/**
 * Counts total completions for each date across all habits
 * @param habits - Array of habits to count
 * @returns Map of date keys to completion counts
 */
const countCompletionsByDate = (habits: Habit[]): Map<string, number> => {
  const counts = new Map<string, number>();

  habits.forEach((habit: Habit) => {
    (habit.completedDates || []).forEach((dateKey: string) => {
      counts.set(dateKey, (counts.get(dateKey) || 0) + 1);
    });
  });

  return counts;
};

/**
 * Builds comprehensive weekly analytics data
 * Includes daily completions, consistency, best/worst habits, and streak info
 * @param habits - Array of habits to analyze
 * @returns Weekly analytics object with series and metrics
 */
export const buildWeeklyAnalytics = (habits: Habit[]): WeeklyAnalytics => {
  const last7Days = buildDateRange(7);
  const counts = countCompletionsByDate(habits);

  // Build daily series for the week
  const weeklySeries: WeeklyDay[] = last7Days.map((date: Date) => {
    const key = toDateKey(date);
    return {
      date: format(date, 'EEE'),
      fullDate: format(date, 'MMM d'),
      count: counts.get(key) || 0,
    };
  });

  // Calculate weekly consistency (percentage of days with at least 1 completion)
  const completedDays = weeklySeries.filter((day: WeeklyDay) => day.count > 0).length;
  const weeklyConsistency = Math.round((completedDays / 7) * 100);

  // Score each habit for analysis
  const habitScores = habits.map((habit: Habit) => ({
    name: habit.name,
    completions: habit.completedDates?.length || 0,
    streak: habit.streak || 0,
  }));

  // Find most and least completed habits
  const mostCompleted = habitScores.reduce(
    (best, current) => (current.completions > best.completions ? current : best),
    { name: 'None', completions: 0, streak: 0 },
  );

  const weakest = habitScores.reduce(
    (weak, current) => (current.completions < weak.completions ? current : weak),
    { name: 'None', completions: 0, streak: 0 },
  );

  // Find longest active streak
  const longestStreak = habitScores.reduce(
    (max: number, current) => Math.max(max, current.streak),
    0,
  );

  // Find day with lowest completions (drop-off day)
  const dropOffDay = weeklySeries.reduce(
    (lowest, current) => (current.count < lowest.count ? current : lowest),
    weeklySeries[0] || { date: 'N/A', count: 0 },
  );

  return {
    weeklySeries,
    weeklyConsistency,
    mostCompletedHabit: mostCompleted.name,
    weakestHabit: weakest.name,
    longestStreak,
    dropOffDay: dropOffDay.date,
  };
};

/**
 * Builds monthly series data for the last 30 days
 * @param habits - Array of habits to analyze
 * @returns Array of daily data for the month
 */
export const buildMonthlySeries = (habits: Habit[]): MonthlySeries[] => {
  const last30Days = buildDateRange(30);
  const counts = countCompletionsByDate(habits);

  return last30Days.map((date: Date) => {
    const key = toDateKey(date);
    return {
      date: format(date, 'MMM d'),
      count: counts.get(key) || 0,
    };
  });
};

/**
 * Builds heatmap data for the last 30 days
 * Used for visualization of habit completion patterns
 * @param habits - Array of habits to analyze
 * @returns Array of heatmap data points
 */
export const buildHeatmapData = (habits: Habit[]): HeatmapData[] => {
  const last30Days = buildDateRange(30);
  const counts = countCompletionsByDate(habits);

  return last30Days.map((date: Date) => {
    const key = toDateKey(date);
    return {
      date: key,
      label: format(date, 'MMM d'),
      count: counts.get(key) || 0,
    };
  });
};

/**
 * Compares productivity between last week and previous week
 * Calculates delta and percentage change
 * @param habits - Array of habits to analyze
 * @returns Trend comparison data
 */
export const buildTrendComparison = (habits: Habit[]): TrendComparison => {
  const counts = countCompletionsByDate(habits);

  // Get date keys for last 7 days and previous 7 days
  const lastWeek = buildDateRange(7).map(toDateKey);
  const prevWeek = buildDateRange(14).slice(0, 7).map(toDateKey);

  // Sum completions for each range
  const sumForRange = (range: string[]): number =>
    range.reduce((total: number, key: string) => total + (counts.get(key) || 0), 0);

  const lastWeekTotal = sumForRange(lastWeek);
  const prevWeekTotal = sumForRange(prevWeek);

  // Calculate delta and percentage change
  const delta = lastWeekTotal - prevWeekTotal;
  const deltaPct =
    prevWeekTotal === 0
      ? lastWeekTotal === 0
        ? 0
        : 100
      : Math.round((delta / prevWeekTotal) * 100);

  return {
    lastWeekTotal,
    prevWeekTotal,
    delta,
    deltaPct,
    direction: delta > 0 ? 'up' : 'down',
  };
};

/**
 * Gets day label from a date key string
 * Converts YYYY-MM-DD to day abbreviation (Mon, Tue, etc.)
 * @param key - Date key in YYYY-MM-DD format
 * @returns Day abbreviation or original key if parsing fails
 */
export const getDayLabelFromKey = (key: string): string => {
  try {
    return format(parseISO(key), 'EEE');
  } catch {
    return key;
  }
};
