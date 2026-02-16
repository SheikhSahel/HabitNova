/**
 * Tests for data export utility
 * Run with: npm test dataExport.test.ts
 */

import {
  exportAsJSON,
  exportAsCSV,
  exportDetailedHistory,
  createBackup,
  getAllBackups,
  deleteBackup,
  restoreFromBackup,
  importFromJSON,
  formatBackupDate,
} from '../utils/dataExport';
import { createMockHabits } from '../utils/testUtils';

const mockMeta = { xp: 100 };

describe('Data Export', () => {
  describe('exportAsJSON', () => {
    it('should export habits as JSON string', () => {
      const habits = createMockHabits(2);
      const json = exportAsJSON(habits, mockMeta);
      expect(typeof json).toBe('string');
      expect(() => JSON.parse(json)).not.toThrow();
    });

    it('should include all habit data in export', () => {
      const habits = createMockHabits(1);
      const json = exportAsJSON(habits, mockMeta);
      const parsed = JSON.parse(json);
      expect(parsed).toHaveProperty('habits');
      expect(parsed).toHaveProperty('exportDate');
      expect(parsed.habits).toHaveLength(1);
    });

    it('should handle empty habits array', () => {
      const json = exportAsJSON([], mockMeta);
      const parsed = JSON.parse(json);
      expect(parsed.habits).toHaveLength(0);
    });
  });

  describe('exportAsCSV', () => {
    it('should export habits as CSV string', () => {
      const habits = createMockHabits(2);
      const csv = exportAsCSV(habits);
      expect(typeof csv).toBe('string');
      expect(csv).toContain(',');
    });

    it('should include header row', () => {
      const habits = createMockHabits(1);
      const csv = exportAsCSV(habits);
      const lines = csv.split('\n');
      expect(lines[0]).toContain('Habit Name');
      expect(lines[0]).toContain('Frequency');
      expect(lines[0]).toContain('Streak');
    });

    it('should include habit data rows', () => {
      const habits = createMockHabits(2);
      const csv = exportAsCSV(habits);
      const lines = csv.split('\n').filter((line) => line.trim());
      expect(lines.length).toBeGreaterThanOrEqual(3); // Header + 2 rows
    });
  });

  describe('exportDetailedHistory', () => {
    it('should export detailed completion history', () => {
      const habits = createMockHabits(2);
      const history = exportDetailedHistory(habits);
      expect(typeof history).toBe('string');
      expect(() => JSON.parse(history)).not.toThrow();
    });

    it('should include completedDates for each habit', () => {
      const habits = createMockHabits(1);
      const history = exportDetailedHistory(habits);
      const parsed = JSON.parse(history);
      expect(parsed.history).toBeDefined();
      expect(Array.isArray(parsed.history)).toBe(true);
    });
  });

  describe('createBackup', () => {
    test('should create backup in localStorage', () => {
      localStorage.clear();
      const habits = createMockHabits(1);
      const backup = createBackup(habits, mockMeta);
      expect(typeof backup).toBe('object');
      expect(backup).toHaveProperty('timestamp');
      expect(backup).toHaveProperty('data');
    });

    it('should store backup with timestamp', () => {
      localStorage.clear();
      const habits = createMockHabits(1);
      createBackup(habits, mockMeta);
      const backups = getAllBackups();
      expect(backups.length).toBeGreaterThan(0);
      expect(backups[0]).toHaveProperty('timestamp');
      expect(backups[0]).toHaveProperty('data');
    });

    it('should limit backups to 10', () => {
      localStorage.clear();
      const habits = createMockHabits(1);
      for (let i = 0; i < 15; i++) {
        createBackup(habits, mockMeta);
      }
      const backups = getAllBackups();
      expect(backups.length).toBeLessThanOrEqual(10);
    });
  });

  describe('getAllBackups', () => {
    it('should return array of backups', () => {
      localStorage.clear();
      const backups = getAllBackups();
      expect(Array.isArray(backups)).toBe(true);
    });

    it('should return empty array when no backups exist', () => {
      localStorage.clear();
      const backups = getAllBackups();
      expect(backups).toHaveLength(0);
    });

    it('should return backups sorted by timestamp descending', () => {
      localStorage.clear();
      const habits = createMockHabits(1);
      createBackup(habits, mockMeta);
      createBackup(habits, mockMeta);
      createBackup(habits, mockMeta);
      const backups = getAllBackups();
      for (let i = 0; i < backups.length - 1; i++) {
        expect(backups[i].timestamp).toBeGreaterThanOrEqual(backups[i + 1].timestamp);
      }
    });
  });

  describe('deleteBackup', () => {
    it('should delete backup by timestamp', () => {
      localStorage.clear();
      const habits = createMockHabits(1);
      const backup = createBackup(habits, mockMeta);
      let backups = getAllBackups();
      expect(backups.length).toBe(1);
      deleteBackup(backup.timestamp);
      backups = getAllBackups();
      expect(backups.length).toBe(0);
    });

    it('should not error if backup timestamp not found', () => {
      localStorage.clear();
      expect(() => deleteBackup(999999999)).not.toThrow();
    });
  });

  describe('restoreFromBackup', () => {
    it('should restore habits from backup', () => {
      localStorage.clear();
      const originalHabits = createMockHabits(2);
      const backup = createBackup(originalHabits, mockMeta);
      const restored = restoreFromBackup(backup);
      expect(restored).toHaveLength(originalHabits.length);
    });

    it('should return null for invalid backup', () => {
      const invalidBackup = { timestamp: 0, data: 'invalid json {' };
      const restored = restoreFromBackup(invalidBackup);
      expect(restored).toBeNull();
    });
  });

  describe('importFromJSON', () => {
    it('should import habits from JSON string', () => {
      const originalHabits = createMockHabits(1);
      const json = exportAsJSON(originalHabits, mockMeta);
      const imported = importFromJSON(json);
      expect(imported).not.toBeNull();
      expect(imported?.length).toBe(originalHabits.length);
    });

    it('should return null for invalid JSON', () => {
      const imported = importFromJSON('invalid json {');
      expect(imported).toBeNull();
    });

    it('should return null for JSON without habits property', () => {
      const invalidJson = JSON.stringify({ data: [] });
      const imported = importFromJSON(invalidJson);
      expect(imported).toBeNull();
    });

    it('should preserve habit data after import', () => {
      const originalHabits = createMockHabits(1);
      const json = exportAsJSON(originalHabits, mockMeta);
      const imported = importFromJSON(json);
      if (imported && imported.length > 0) {
        const original = originalHabits[0];
        const importedHabit = imported[0];
        expect(importedHabit.name).toBe(original.name);
        expect(importedHabit.goal).toBe(original.goal);
      }
    });
  });

  describe('formatBackupDate', () => {
    it('should format date string as human readable', () => {
      const timestamp = Date.now();
      const formatted = formatBackupDate(timestamp);
      expect(typeof formatted).toBe('string');
      expect(formatted.length).toBeGreaterThan(0);
    });

    it('should include time in formatted output', () => {
      const timestamp = Date.now();
      const formatted = formatBackupDate(timestamp);
      // Should contain time indicator (HH:MM format)
      expect(formatted).toMatch(/\d+:\d+/);
    });
  });
});
