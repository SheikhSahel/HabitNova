/**
 * AI Insights Generator
 * Generates actionable insights from habit analytics and trends
 */

import { differenceInCalendarDays, parseISO } from 'date-fns';
import type { Habit } from '../types';
import { buildTrendComparison } from './analyticsEngine';
import { generatePredictiveInsights } from './advancedAnalytics';
import { getLocalDateKey } from './streakCalculator';

interface InsightInput {
  weeklySeries: Array<{ date: string; fullDate: string; count: number }>;
  weeklyConsistency: number;
  mostCompletedHabit: string;
  weakestHabit: string;
  longestStreak: number;
  dropOffDay: string;
  habits: Habit[];
  trend: ReturnType<typeof buildTrendComparison>;
}

/**
 * Generate AI-powered insights from analytics data
 * @param data - Analytics data and habits
 * @returns Array of insight strings
 */
export const generateInsights = (data: InsightInput): string[] => {
  const insights: string[] = [];
  const todayKey = getLocalDateKey();
  const today = new Date();

  // Streak insights
  if (data.longestStreak >= 30) {
    insights.push(`🔥 Amazing! Your longest streak is ${data.longestStreak} days.`);
  } else if (data.longestStreak >= 14) {
    insights.push(`🎯 Great momentum! You've built a ${data.longestStreak}-day streak.`);
  } else if (data.longestStreak >= 7) {
    insights.push(`✨ Good start! Your ${data.longestStreak}-day streak shows dedication.`);
  }

  // Consistency insights
  if (data.weeklyConsistency >= 80) {
    insights.push('💪 Your consistency this week is outstanding - keep it up!');
  } else if (data.weeklyConsistency >= 60) {
    insights.push('📈 You\'re doing well this week. Just a bit more to reach your best!');
  } else if (data.weeklyConsistency >= 40) {
    insights.push('🚀 You\'re making progress. Push a little harder to reach your goals.');
  } else {
    insights.push('💡 Start the week strong with your habits to build momentum.');
  }

  // Trend insights
  if (data.trend.deltaPct > 20) {
    insights.push('📊 Your productivity is surging! This week is 20%+ better than last.');
  } else if (data.trend.deltaPct < -20) {
    insights.push('⚠️ Your completion rate dropped lately. Try to refocus on your goals.');
  }

  // Drop-off insights
  if (data.dropOffDay) {
    insights.push(`📍 Watch out for ${data.dropOffDay} - your habits dip that day.`);
  }

  // Top performer insight
  if (data.mostCompletedHabit) {
    insights.push(`⭐ ${data.mostCompletedHabit} is your most consistent habit. Great work!`);
  }

  // Weakest habit insight
  if (data.weakestHabit) {
    insights.push(`🎯 Focus on "${data.weakestHabit}" to build consistency across all habits.`);
  }

  // Habit-science interventions (implementation intent + friction reduction)
  if (data.habits.length > 0) {
    insights.push('🧠 Try an implementation intention: "After [cue], I will [habit]."');
    insights.push('🧱 Reduce friction: make your habit 2 minutes easier on low-energy days.');
  }

  // Adaptive goal adjustments
  data.habits.forEach((habit) => {
    const daysSinceCreated = Math.max(
      1,
      Math.floor((Date.now() - new Date(habit.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
    );
    const completionRate = (habit.completedDates?.length || 0) / daysSinceCreated;
    if (completionRate > 0.85 && habit.goal < 5) {
      insights.push(`📈 ${habit.name} is steady. Consider raising the goal to ${habit.goal + 1}.`);
    }
    if (completionRate < 0.3 && habit.goal > 1) {
      insights.push(`🎯 ${habit.name} feels heavy. Try lowering the goal to ${habit.goal - 1}.`);
    }
  });

  // Streak risk detection
  const atRisk = data.habits.filter((habit) => {
    if (!habit.lastProgressDate) return false;
    const lastDate = parseISO(habit.lastProgressDate || todayKey);
    return differenceInCalendarDays(today, lastDate) >= 2 && habit.streak > 0;
  });

  if (atRisk.length > 0) {
    const names = atRisk.slice(0, 2).map((h) => h.name).join(', ');
    insights.push(`⚠️ Streaks at risk: ${names}. Schedule a quick win today.`);
  }

  // Generate predictive insights if we have trends
  if (data.habits.length > 0 && data.trend) {
    const trendPoint = {
      label: 'current',
      month: new Date().toISOString().substring(0, 7),
      count: data.weeklySeries.reduce((sum, d) => sum + d.count, 0),
      deltaPct: data.trend.deltaPct,
    };
    const predictions = generatePredictiveInsights(data.habits, trendPoint);
    insights.push(
      ...predictions.map(
        (p) => `${p.type === 'milestone' ? '🏆' : p.type === 'pattern' ? '📊' : p.type === 'recommendation' ? '💡' : '⚠️'} ${p.message}`,
      ),
    );
  }

  // Return up to 6 insights
  return insights.slice(0, 6);
};
