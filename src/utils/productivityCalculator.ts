/**
 * Productivity scoring and level progression calculations
 * Manages user XP, levels, and overall productivity metrics
 */

import { buildTrendComparison } from './analyticsEngine';
import type { Habit, LevelData } from '../types';

interface ProductivityScore {
  totalScore: number;
  streakScore: number;
  completionRate: number;
  consistencyScore: number;
  band: 'Low' | 'Steady' | 'High';
  color: string;
}

interface ProductivityTrend {
  lastWeekTotal: number;
  prevWeekTotal: number;
  delta: number;
  deltaPct: number;
  direction: 'up' | 'down';
}

/**
 * Clamps a value between min and max
 * @param value - The value to clamp
 * @param min - Minimum value (default 0)
 * @param max - Maximum value (default 100)
 * @returns The clamped value
 */
const clamp = (value: number, min: number = 0, max: number = 100): number =>
  Math.min(max, Math.max(min, value));

/**
 * Calculates the total XP required to reach a specific level
 * Uses exponential scaling - higher levels require much more XP
 * @param level - The target level (1-based)
 * @returns The total cumulative XP needed to reach that level
 */
export const getXPForLevel = (level: number): number => {
  const baseXP = 100;
  let totalXP = 0;

  for (let i = 1; i < level; i++) {
    // Each level requires 1.2x more XP than the previous
    totalXP += Math.floor(baseXP * Math.pow(1.2, i - 1));
  }

  return totalXP;
};

/**
 * Calculates current level and progress data based on total XP
 * @param totalXP - The total XP accumulated
 * @returns Level data including current level, progress percentage, and XP info
 */
export const getLevelData = (totalXP: number): LevelData => {
  let currentLevel = 1;
  let accumulatedXP = 0;

  // Find the current level by accumulating XP
  while (accumulatedXP + getXPForLevel(currentLevel + 1) <= totalXP) {
    currentLevel += 1;
    accumulatedXP += getXPForLevel(currentLevel);
  }

  const currentLevelXPRequirement = getXPForLevel(currentLevel);
  const nextLevelXPRequirement = getXPForLevel(currentLevel + 1);

  // XP within current level
  const currentXP = totalXP - accumulatedXP;

  // Calculate progress to next level as percentage
  const xpForNextLevel = nextLevelXPRequirement - currentLevelXPRequirement;
  const progressPercent = Math.round((currentXP / xpForNextLevel) * 100);

  return {
    xp: totalXP,
    level: currentLevel,
    xpToNext: Math.max(0, nextLevelXPRequirement - totalXP),
    progressPct: progressPercent,
  };
};

/**
 * Calculates comprehensive productivity score from habit data
 * Considers completion rate, streaks, and consistency
 * @param habits - Array of habits to analyze
 * @param weeklyConsistency - Optional weekly consistency score (0-100)
 * @returns Productivity score object with metrics and band classification
 */
export const calculateProductivityScore = (
  habits: Habit[] = [],
  weeklyConsistency: number = 0,
): ProductivityScore => {
  if (!habits.length) {
    return {
      totalScore: 0,
      streakScore: 0,
      completionRate: 0,
      consistencyScore: 0,
      band: 'Low',
      color: 'text-rose-500',
    };
  }

  // Calculate total completions across all habits
  const completedTotal = habits.reduce(
    (sum: number, habit: Habit) => sum + (habit.completedDates?.length || 0),
    0,
  );

  // Calculate total goals across all habits
  const goalsTotal = habits.reduce((sum: number, habit: Habit) => sum + (habit.goal || 1), 0);

  // Calculate average streak length
  const avgStreak = habits.reduce((sum: number, habit: Habit) => sum + (habit.streak || 0), 0) / habits.length;

  // Calculate average frequency (goals)
  const avgGoal = goalsTotal / habits.length;

  // Score components (0-100 each)
  const completionRateScore = clamp((completedTotal / Math.max(1, habits.length * 7)) * 100);
  const streakScore = clamp((avgStreak / 14) * 100);
  const consistencyScore = clamp(weeklyConsistency);
  const difficultyWeight = clamp((avgGoal / 6) * 100);

  // Weighted calculation (weighted average of components)
  const weighted =
    completionRateScore * 0.4 + // Completion rate is most important (40%)
    streakScore * 0.25 + // Streak consistency (25%)
    consistencyScore * 0.2 + // Weekly consistency (20%)
    difficultyWeight * 0.15; // Challenge difficulty (15%)

  // Final score clamped to 0-100
  const totalScore = Math.round(clamp(weighted));

  // Determine band and color based on score
  let band: 'Low' | 'Steady' | 'High' = 'Low';
  let color = 'text-rose-500';

  if (totalScore >= 70) {
    band = 'High';
    color = 'text-emerald-500';
  } else if (totalScore >= 40) {
    band = 'Steady';
    color = 'text-amber-500';
  }

  return {
    totalScore,
    streakScore,
    completionRate: completionRateScore,
    consistencyScore,
    band,
    color,
  };
};

/**
 * Calculates trend comparison between last week and previous week
 * Shows if productivity is improving or declining
 * @param habits - Array of habits to analyze
 * @returns Trend data with direction indicator
 */
export const calculateProductivityTrend = (habits: Habit[] = []): ProductivityTrend => {
  const trend = buildTrendComparison(habits);
  const isPositive = trend.delta >= 0;

  return {
    lastWeekTotal: trend.lastWeekTotal,
    prevWeekTotal: trend.prevWeekTotal,
    delta: trend.delta,
    deltaPct: trend.deltaPct,
    direction: isPositive ? 'up' : 'down',
  };
};
