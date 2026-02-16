import type { Habit } from '../types';
import { getLocalDateKey } from './streakCalculator';

export const HABITS_STORAGE_KEY = 'smart-habit-tracker-habits';
export const META_STORAGE_KEY = 'smart-habit-tracker-meta';
export const STORAGE_VERSION_KEY = 'smart-habit-tracker-storage-version';
export const LATEST_STORAGE_VERSION = 2;

const normalizeLegacyHabit = (habit: Habit, todayKey: string): Habit => ({
  ...habit,
  id: typeof habit.id === 'string' ? habit.id : `${Date.now()}`,
  name: typeof habit.name === 'string' ? habit.name : 'Untitled Habit',
  goal: Number(habit.goal || 1),
  progress: Number(habit.progress || 0),
  streak: Number(habit.streak || 0),
  completedDates: Array.isArray(habit.completedDates) ? habit.completedDates : [],
  createdAt: typeof habit.createdAt === 'string' ? habit.createdAt : new Date().toISOString(),
  lastProgressDate:
    typeof habit.lastProgressDate === 'string' ? habit.lastProgressDate : todayKey,
  updatedAt: habit.updatedAt || Date.now(),
});

export const migrateLocalStorage = (): void => {
  if (typeof window === 'undefined') return;

  const storedVersion = Number(window.localStorage.getItem(STORAGE_VERSION_KEY) || '1');
  const version = Number.isNaN(storedVersion) ? 1 : storedVersion;

  if (version >= LATEST_STORAGE_VERSION) return;

  const todayKey = getLocalDateKey();

  if (version < 2) {
    const rawHabits = window.localStorage.getItem(HABITS_STORAGE_KEY);
    if (rawHabits) {
      try {
        const parsed = JSON.parse(rawHabits) as Habit[];
        if (Array.isArray(parsed)) {
          const normalized = parsed.map((habit) => normalizeLegacyHabit(habit, todayKey));
          window.localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(normalized));
        }
      } catch {
        // If data is corrupted, leave it untouched for manual recovery.
      }
    }

    const rawMeta = window.localStorage.getItem(META_STORAGE_KEY);
    if (rawMeta) {
      try {
        const parsed = JSON.parse(rawMeta) as { xp?: number };
        window.localStorage.setItem(
          META_STORAGE_KEY,
          JSON.stringify({ xp: Number(parsed?.xp || 0) }),
        );
      } catch {
        // Ignore corrupted meta entries.
      }
    }
  }

  window.localStorage.setItem(STORAGE_VERSION_KEY, String(LATEST_STORAGE_VERSION));
};
