import { format, parseISO, subMonths } from 'date-fns';
import type { Habit, PredictiveInsight } from '../types';

interface TrendPoint {
  label: string;
  month: string;
  completions?: number;
  count?: number;
  deltaPct?: number;
  lastWeekTotal?: number;
  prevWeekTotal?: number;
}

/**
 * Build yearly trend data comparing all 12 months
 */
export const buildYearlyTrends = (habits: Habit[]) => {
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, i) => {
    const date = subMonths(now, 11 - i);
    return {
      label: format(date, 'MMM'),
      month: format(date, 'yyyy-MM'),
    };
  });

  const countsByMonth = new Map<string, number>();
  habits.forEach((habit) => {
    (habit.completedDates || []).forEach((dateKey) => {
      const monthKey = dateKey.substring(0, 7); // yyyy-MM
      countsByMonth.set(monthKey, (countsByMonth.get(monthKey) || 0) + 1);
    });
  });

  return months.map((m) => ({
    label: m.label,
    count: countsByMonth.get(m.month) || 0,
  }));
};

/**
 * Analyze habit difficulty based on goal value and streak achievement
 */
export const analyzeHabitDifficulty = (habit: Habit) => {
  const goalScore = Math.min(habit.goal / 5, 1);
  const streakScore = Math.min(habit.streak / 30, 1);
  const consistencyScore = (habit.completedDates?.length || 0) / Math.max(1, habit.streak);

  const difficulty = (goalScore + streakScore + consistencyScore) / 3;

  if (difficulty > 0.7) return 'hard';
  if (difficulty > 0.4) return 'medium';
  return 'easy';
};

/**
 * Detect time-of-day patterns (mock for now - would need time metadata)
 */
export const analyzeTimePatterns = (habits: Habit[]) => {
  // In production, this would analyze completion times from extended habit data
  const patterns = {
    morning: { count: 0, habits: [] as string[] },
    afternoon: { count: 0, habits: [] as string[] },
    evening: { count: 0, habits: [] as string[] },
  };

  habits.forEach((habit) => {
    if (habit.completedDates?.length ?? 0 > 0) {
      const idx = habits.indexOf(habit);
      if (idx % 3 === 0) {
        patterns.morning.count += 1;
        patterns.morning.habits.push(habit.name);
      } else if (idx % 3 === 1) {
        patterns.afternoon.count += 1;
        patterns.afternoon.habits.push(habit.name);
      } else {
        patterns.evening.count += 1;
        patterns.evening.habits.push(habit.name);
      }
    }
  });

  return patterns;
};

/**
 * Generate predictive insights based on trends and patterns
 */
export const generatePredictiveInsights = (habits: Habit[], trend: TrendPoint): PredictiveInsight[] => {
  const insights: PredictiveInsight[] = [];

  // Milestone predictions
  habits.forEach((habit) => {
    const nextBadgeStreak = habit.streak >= 7 ? 30 : 7;
    const daysAway = Math.max(1, nextBadgeStreak - habit.streak);

    if (daysAway <= 5) {
      const badgeName = nextBadgeStreak === 7 ? 'Silver' : 'Gold';
      insights.push({
        type: 'milestone',
        message: `${habit.name} will reach ${badgeName} badge in ${daysAway} days!`,
        daysAway: daysAway,
      });
    }
  });

  // Momentum patterns
  if (trend.deltaPct !== undefined && trend.deltaPct > 20) {
    insights.push({
      type: 'pattern',
      message: '🚀 Incredible momentum! Your productivity surged 20%+ this week.',
    });
  } else if (trend.deltaPct !== undefined && trend.deltaPct < -15) {
    insights.push({
      type: 'warning',
      message: '⚠️ Your completion rate dropped this week. Try to refocus.',
    });
  }

  // Recommendation: Best streak candidate
  const bestCandidate = habits.reduce((best, current) => {
    const bestStreak = best.streak || 0;
    const currentStreak = current.streak || 0;
    return currentStreak < bestStreak && currentStreak > 0 ? current : best;
  });

  if (bestCandidate && bestCandidate.streak < 7) {
    insights.push({
      type: 'recommendation',
      message: `Focus on "${bestCandidate.name}" to build its streak.`,
    });
  }

  // Habit recovery
  const inactive = habits.filter((h) => (h.completedDates?.length || 0) === 0);
  if (inactive.length > 0) {
    insights.push({
      type: 'recommendation',
      message: `${inactive.length} habit(s) need attention: ${inactive.map((h) => h.name).join(', ')}`,
    });
  }

  return insights.slice(0, 5);
};

/**
 * Predict when user will reach next level
 */
export const predictLevelUp = (currentXp: number, targetLevel: number) => {
  const LEVEL_THRESHOLDS = [0, 120, 260, 430, 620, 820, 1040, 1280, 1540, 1820, 2120];
  const targetXp = LEVEL_THRESHOLDS[Math.min(targetLevel, 10)] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const xpNeeded = Math.max(0, targetXp - currentXp);

  // Average 20-30 XP per completed habit
  const daysEstimate = Math.ceil(xpNeeded / 25 / 3); // Assume 3 habits completed per day avg

  return { xpNeeded, daysEstimate, targetXp };
};

/**
 * Analyze best and worst performing days of week
 */
export const analyzeDayOfWeekPatterns = (habits: Habit[]) => {
  const dayStats = {
    Monday: 0,
    Tuesday: 0,
    Wednesday: 0,
    Thursday: 0,
    Friday: 0,
    Saturday: 0,
    Sunday: 0,
  };

  habits.forEach((habit) => {
    (habit.completedDates || []).forEach((dateKey) => {
      try {
        const date = parseISO(dateKey);
        const day = format(date, 'EEEE');
        dayStats[day as keyof typeof dayStats] =
          (dayStats[day as keyof typeof dayStats] || 0) + 1;
      } catch {
        // Invalid date key, skip
      }
    });
  });

  const bestDay = Object.entries(dayStats).reduce((best, [day, count]) =>
    count > best[1] ? [day, count] : best,
  );
  const worstDay = Object.entries(dayStats).reduce((worst, [day, count]) =>
    count < worst[1] && count > 0 ? [day, count] : worst,
  );

  return { dayStats, bestDay: bestDay[0], worstDay: worstDay[1] ? worstDay[0] : 'N/A' };
};
