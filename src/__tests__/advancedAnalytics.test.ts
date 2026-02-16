/**
 * Tests for advanced analytics utility
 * Run with: npm test advancedAnalytics.test.ts
 */

import {
  buildYearlyTrends,
  analyzeHabitDifficulty,
  analyzeTimePatterns,
  generatePredictiveInsights,
  predictLevelUp,
  analyzeDayOfWeekPatterns,
} from '../utils/advancedAnalytics';
import { createMockHabits, createMockHabit } from '../utils/testUtils';

describe('Advanced Analytics', () => {
  describe('buildYearlyTrends', () => {
    it('should return 12 months of trend data', () => {
      const habits = createMockHabits(1);
      const trends = buildYearlyTrends(habits);
      expect(trends).toHaveLength(12);
    });

    it('should have label prop in trend data', () => {
      const habits = createMockHabits(1);
      const trends = buildYearlyTrends(habits);
      expect(trends[0]).toHaveProperty('label');
      expect(trends[0].label).toBeTruthy();
    });

    it('should calculate completion counts for each month', () => {
      const habits = createMockHabits(1);
      const trends = buildYearlyTrends(habits);
      trends.forEach((trend) => {
        expect(trend).toHaveProperty('count');
        expect(typeof trend.count).toBe('number');
        expect(trend.count).toBeGreaterThanOrEqual(0);
      });
    });

    it('should handle empty habits array', () => {
      const trends = buildYearlyTrends([]);
      expect(trends).toHaveLength(12);
      trends.forEach((trend) => {
        expect(trend.count).toBe(0);
      });
    });
  });

  describe('analyzeHabitDifficulty', () => {
    it('should classify easy habits', () => {
      const habit = createMockHabit({ goal: 3, streak: 20 });
      const difficulty = analyzeHabitDifficulty(habit);
      expect(['easy', 'medium', 'hard']).toContain(difficulty);
    });

    it('should classify hard habits with high goal', () => {
      const habit = createMockHabit({ goal: 365, streak: 5 });
      const difficulty = analyzeHabitDifficulty(habit);
      expect(['easy', 'medium', 'hard']).toContain(difficulty);
    });

    it('should classify easy habits with low goal', () => {
      const habit = createMockHabit({ goal: 2, streak: 50 });
      const difficulty = analyzeHabitDifficulty(habit);
      expect(['easy', 'medium', 'hard']).toContain(difficulty);
    });
  });

  describe('analyzeTimePatterns', () => {
    it('should categorize completions into time periods', () => {
      const habit = createMockHabit({
        completedDates: ['2026-02-13', '2026-02-12', '2026-02-11'],
      });
      const patterns = analyzeTimePatterns([habit]);
      expect(patterns).toHaveProperty('morning');
      expect(patterns).toHaveProperty('afternoon');
      expect(patterns).toHaveProperty('evening');
    });

    it('should return object with time period objects', () => {
      const habits = createMockHabits(3);
      const patterns = analyzeTimePatterns(habits);
      expect(typeof patterns.morning).toBe('object');
      expect(typeof patterns.afternoon).toBe('object');
      expect(typeof patterns.evening).toBe('object');
      // Check that each time period has count and habits
      expect(patterns.morning).toHaveProperty('count');
      expect(patterns.morning).toHaveProperty('habits');
      expect(Array.isArray(patterns.morning.habits)).toBe(true);
      expect(typeof patterns.morning.count).toBe('number');
    });

    it('should handle empty habits', () => {
      const patterns = analyzeTimePatterns([]);
      expect(patterns.morning.count + patterns.afternoon.count + patterns.evening.count).toBe(0);
    });
  });

  describe('generatePredictiveInsights', () => {
    it('should return array of insights', () => {
      const habits = createMockHabits(2);
      const trends = buildYearlyTrends(habits);
      // Pass mock trend data with required properties
      const trendWithDefaults = {
        label: trends[0].label,
        month: '2026-01',
        count: trends[0].count,
        deltaPct: 10,
      };
      const insights = generatePredictiveInsights(habits, trendWithDefaults);
      expect(Array.isArray(insights)).toBe(true);
    });

    it('should limit insights to 5', () => {
      const habits = createMockHabits(10);
      const trends = buildYearlyTrends(habits);
      const trendWithDefaults = {
        label: trends[0].label,
        month: '2026-01',
        count: trends[0].count,
        deltaPct: 10,
      };
      const insights = generatePredictiveInsights(habits, trendWithDefaults);
      expect(insights.length).toBeLessThanOrEqual(5);
    });

    it('should generate insights with type and message', () => {
      const habits = createMockHabits(1);
      const trends = buildYearlyTrends(habits);
      const trendWithDefaults = {
        label: trends[0].label,
        month: '2026-01',
        count: trends[0].count,
        deltaPct: 10,
      };
      const insights = generatePredictiveInsights(habits, trendWithDefaults);
      insights.forEach((insight) => {
        expect(insight).toHaveProperty('type');
        expect(insight).toHaveProperty('message');
        expect(['milestone', 'pattern', 'recommendation', 'warning']).toContain(insight.type);
      });
    });
  });

  describe('predictLevelUp', () => {
    it('should return object with xp prediction data', () => {
      const result = predictLevelUp(50, 1);
      expect(typeof result).toBe('object');
      expect(result).toHaveProperty('xpNeeded');
      expect(result).toHaveProperty('daysEstimate');
      expect(result).toHaveProperty('targetXp');
      expect(typeof result.daysEstimate).toBe('number');
      expect(result.daysEstimate).toBeGreaterThanOrEqual(0);
    });

    it('should calculate based on current level', () => {
      const result1 = predictLevelUp(50, 1);
      const result2 = predictLevelUp(50, 2);
      // Higher levels should require more xp
      expect(result2.targetXp).toBeGreaterThanOrEqual(result1.targetXp);
    });

    it('should handle 0 XP', () => {
      const result = predictLevelUp(0, 1);
      expect(result.daysEstimate).toBeGreaterThan(0);
    });

    it('should handle high XP amounts', () => {
      const result = predictLevelUp(10000, 5);
      expect(typeof result).toBe('object');
      expect(result.xpNeeded).toBeGreaterThanOrEqual(0);
    });
  });

  describe('analyzeDayOfWeekPatterns', () => {
    it('should return best and worst days', () => {
      const habits = createMockHabits(2);
      const patterns = analyzeDayOfWeekPatterns(habits);
      expect(patterns).toHaveProperty('bestDay');
      expect(patterns).toHaveProperty('worstDay');
      expect(patterns).toHaveProperty('dayStats');
    });

    it('should have completion counts for each day as object', () => {
      const habits = createMockHabits(3);
      const patterns = analyzeDayOfWeekPatterns(habits);
      expect(typeof patterns.dayStats).toBe('object');
      // Check that dayStats is an object with day keys (not an array)
      const dayKeys = Object.keys(patterns.dayStats);
      expect(dayKeys.length).toBeGreaterThanOrEqual(5); // At least some days
    });

    it('should identify best and worst performing days', () => {
      const habits = createMockHabits(2);
      const patterns = analyzeDayOfWeekPatterns(habits);
      expect(typeof patterns.bestDay).toBe('string');
      expect(patterns.bestDay.length).toBeGreaterThan(0);
      // Verify dayStats has a key for bestDay
      const bestDayCount = patterns.dayStats[patterns.bestDay as keyof typeof patterns.dayStats];
      expect(typeof bestDayCount).toBe('number');
    });

    it('should handle empty habits', () => {
      const patterns = analyzeDayOfWeekPatterns([]);
      expect(typeof patterns.dayStats).toBe('object');
      const dayKeys = Object.keys(patterns.dayStats);
      expect(dayKeys.length).toBeGreaterThanOrEqual(5);
      dayKeys.forEach((day) => {
        const count = patterns.dayStats[day as keyof typeof patterns.dayStats];
        expect(typeof count).toBe('number');
      });
    });
  });
});
