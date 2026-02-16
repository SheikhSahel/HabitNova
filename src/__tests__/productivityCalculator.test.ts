/**
 * Tests for productivity calculator utility
 * Run with: npm test productivityCalculator.test.ts
 */

import { calculateProductivityScore, getLevelData, getXPForLevel } from '../utils/productivityCalculator';
import { createMockHabits, createMockHabit } from '../utils/testUtils';

describe('Productivity Calculator', () => {
  describe('getXPForLevel', () => {
    it('should return number for valid level', () => {
      const xp = getXPForLevel(1);
      expect(typeof xp).toBe('number');
      expect(xp).toBeGreaterThan(0);
    });

    it('should increase XP required for higher levels', () => {
      const xpLevel1 = getXPForLevel(1);
      const xpLevel2 = getXPForLevel(2);
      const xpLevel3 = getXPForLevel(3);
      expect(xpLevel2).toBeGreaterThan(xpLevel1);
      expect(xpLevel3).toBeGreaterThan(xpLevel2);
    });

    it('should handle level 1', () => {
      const xp = getXPForLevel(1);
      expect(xp).toBe(100); // Base XP
    });

    it('should scale exponentially for higher levels', () => {
      const xpLevel5 = getXPForLevel(5);
      const xpLevel10 = getXPForLevel(10);
      // Level 10 should require significantly more than level 5
      expect(xpLevel10).toBeGreaterThan(xpLevel5 * 1.5);
    });
  });

  describe('getLevelData', () => {
    it('should return level and XP info for total XP', () => {
      const levelData = getLevelData(500);
      expect(levelData).toHaveProperty('level');
      expect(levelData).toHaveProperty('xp');
      expect(levelData).toHaveProperty('xpToNext');
      expect(levelData).toHaveProperty('progressPct');
    });

    it('should calculate correct level for 0 XP', () => {
      const levelData = getLevelData(0);
      expect(levelData.level).toBe(1);
      expect(levelData.xp).toBe(0);
    });

    it('should calculate progress to next level', () => {
      const levelData = getLevelData(150);
      expect(levelData).toHaveProperty('progressPct');
      expect(levelData.progressPct).toBeGreaterThanOrEqual(0);
      expect(levelData.progressPct).toBeLessThanOrEqual(100);
    });

    it('should increment level after sufficient XP', () => {
      const levelData1 = getLevelData(100);
      const levelData2 = getLevelData(500);
      expect(levelData2.level).toBeGreaterThan(levelData1.level);
    });

    it('should reset currentXP on new level', () => {
      const xpForLevel1 = getXPForLevel(1);
      const levelData = getLevelData(xpForLevel1 + 50);
      expect(levelData.xp).toBeGreaterThanOrEqual(0);
      expect(levelData.xpToNext).toBeLessThanOrEqual(getXPForLevel(2));
    });
  });

  describe('calculateProductivityScore', () => {
    it('should return object with score metrics', () => {
      const habits = createMockHabits(3);
      const score = calculateProductivityScore(habits);
      expect(score).toHaveProperty('totalScore');
      expect(score).toHaveProperty('streakScore');
      expect(score).toHaveProperty('completionRate');
      expect(score).toHaveProperty('consistencyScore');
    });

    it('should return 0 for empty habits', () => {
      const score = calculateProductivityScore([]);
      expect(score.totalScore).toBe(0);
    });

    it('should calculate based on streaks', () => {
      const habit1 = createMockHabit({ streak: 10 });
      const habit2 = createMockHabit({ streak: 5 });
      const score1 = calculateProductivityScore([habit1]);
      const score2 = calculateProductivityScore([habit2]);
      expect(score1.streakScore).toBeGreaterThan(score2.streakScore);
    });

    it('should account for completion rate', () => {
      const habits = createMockHabits(2);
      const score = calculateProductivityScore(habits);
      expect(score.completionRate).toBeGreaterThanOrEqual(0);
      expect(score.completionRate).toBeLessThanOrEqual(100);
    });

    it('should provide consistency score', () => {
      const habits = createMockHabits(3);
      const score = calculateProductivityScore(habits);
      expect(score.consistencyScore).toBeGreaterThanOrEqual(0);
      expect(score.consistencyScore).toBeLessThanOrEqual(100);
    });

    it('should scale total score appropriately', () => {
      const singleHabit = createMockHabit({ streak: 30 });
      const score = calculateProductivityScore([singleHabit]);
      expect(score.totalScore).toBeGreaterThan(0);
      expect(score.totalScore).toBeLessThanOrEqual(1000); // Reasonable max
    });

    it('should handle multiple habits with different streaks', () => {
      const habits = [
        createMockHabit({ streak: 50 }),
        createMockHabit({ streak: 20 }),
        createMockHabit({ streak: 5 }),
      ];
      const score = calculateProductivityScore(habits);
      expect(score.totalScore).toBeGreaterThan(0);
      // More non-zero scores
      const nonZeroScores = [
        score.streakScore,
        score.completionRate,
        score.consistencyScore,
      ].filter((s) => s > 0);
      expect(nonZeroScores.length).toBeGreaterThan(0);
    });
  });
});
