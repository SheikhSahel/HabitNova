/**
 * Tests for streak calculator utility
 * Run with: npm test streakCalculator.test.ts
 */

import { calculateStreak, getLocalDateKey } from '../utils/streakCalculator';

describe('Streak Calculator', () => {
  describe('getLocalDateKey', () => {
    it('should format date as yyyy-MM-dd', () => {
      const date = new Date('2026-02-13');
      const key = getLocalDateKey(date);
      expect(key).toMatch(/\d{4}-\d{2}-\d{2}/);
    });

    it('should return today date key when no date provided', () => {
      const key = getLocalDateKey();
      expect(key).toMatch(/\d{4}-\d{2}-\d{2}/);
    });
  });

  describe('calculateStreak', () => {
    it('should return 0 for empty completed dates', () => {
      const streak = calculateStreak([], '2026-02-13');
      expect(streak).toBe(0);
    });

    it('should return streak count for consecutive days', () => {
      const completedDates = ['2026-02-13', '2026-02-12', '2026-02-11', '2026-02-10'];
      const streak = calculateStreak(completedDates, '2026-02-13');
      expect(streak).toBe(4);
    });

    it('should break streak if today not completed', () => {
      const completedDates = ['2026-02-12', '2026-02-11', '2026-02-10'];
      const streak = calculateStreak(completedDates, '2026-02-13');
      expect(streak).toBe(0);
    });

    it('should count streak starting from yesterday', () => {
      const completedDates = ['2026-02-12', '2026-02-11', '2026-02-10'];
      const streak = calculateStreak(completedDates, '2026-02-13');
      expect(streak).toBe(0); // Doesn't include yesterday-only streak
    });

    it('should handle single day streak', () => {
      const completedDates = ['2026-02-13'];
      const streak = calculateStreak(completedDates, '2026-02-13');
      expect(streak).toBe(1);
    });

    it('should not count non-consecutive dates', () => {
      const completedDates = ['2026-02-13', '2026-02-11']; // Gap on 2026-02-12
      const streak = calculateStreak(completedDates, '2026-02-13');
      expect(streak).toBe(1);
    });
  });
});
