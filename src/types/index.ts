/**
 * Core type definitions for Smart Habit Tracker
 */

export interface Habit {
  id: string;
  name: string;
  goal: number;
  progress: number;
  streak: number;
  completedDates: string[];
  createdAt: string;
  lastProgressDate: string;
  updatedAt?: number;
  serverUpdatedAt?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
}

export interface HabitSummary {
  total: number;
  completedToday: number;
  longestStreak: number;
}

export interface LevelData {
  xp: number;
  level: number;
  xpToNext: number;
  progressPct: number;
}

export interface LevelUpEvent {
  level: number;
}

export interface ProductivityMetrics {
  score: number;
  color: string;
  band: 'Low' | 'Steady' | 'High';
}

export interface TrendData {
  lastWeekTotal: number;
  prevWeekTotal: number;
  delta: number;
  deltaPct: number;
  direction: 'up' | 'down';
}

export interface AnalyticsData {
  weeklySeries: Array<{ date: string; fullDate: string; count: number }>;
  weeklyConsistency: number;
  mostCompletedHabit: string;
  weakestHabit: string;
  longestStreak: number;
  dropOffDay: string;
}

export interface WeeklyData {
  date: string;
  count: number;
}

export interface HeatmapDay {
  date: string;
  label: string;
  count: number;
}

export interface PredictiveInsight {
  type: 'milestone' | 'pattern' | 'recommendation' | 'warning';
  message: string;
  daysAway?: number;
}

export interface ExportData {
  habits: Habit[];
  meta: {
    xp: number;
    exportedAt: string;
    version: string;
  };
}

export interface HabitsContextValue {
  habits: Habit[];
  addHabit: (data: { name: string; goal: number }) => void;
  deleteHabit: (id: string) => void;
  completeHabit: (id: string) => boolean;
  replaceHabits?: (nextHabits: Habit[]) => void;
  summary: HabitSummary;
  levelData: LevelData;
  levelUpEvent: LevelUpEvent | null;
  clearLevelUpEvent: () => void;
  syncStatus?: 'disabled' | 'idle' | 'syncing' | 'error';
}
