import type { Habit, ExportData } from '../types';

/**
 * Export habits data as JSON
 */
export const exportAsJSON = (habits: Habit[], meta: { xp: number }): string => {
  const data: ExportData = {
    habits,
    meta: {
      xp: meta.xp,
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
    },
  };

  return JSON.stringify(data, null, 2);
};

/**
 * Export habits data as CSV
 */
export const exportAsCSV = (habits: Habit[]): string => {
  const headers = [
    'Habit Name',
    'Goal',
    'Current Streak',
    'Total Completions',
    'Completion Rate',
    'Created At',
  ];

  const rows = habits.map((habit) => {
    const completions = habit.completedDates?.length || 0;
    const daysSinceCreated = Math.max(
      1,
      Math.floor((Date.now() - new Date(habit.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
    );
    const rate = ((completions / daysSinceCreated) * 100).toFixed(1);

    return [
      `"${habit.name}"`,
      habit.goal,
      habit.streak,
      completions,
      `${rate}%`,
      new Date(habit.createdAt).toLocaleDateString(),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
};

/**
 * Export detailed habit history as CSV
 */
export const exportDetailedHistory = (habits: Habit[]): string => {
  const rows: string[] = [];

  habits.forEach((habit) => {
    (habit.completedDates || []).forEach((dateKey) => {
      rows.push(`"${habit.name}",${dateKey}`);
    });
  });

  return ['Habit Name,Date Completed', ...rows].join('\n');
};

/**
 * Download file to user's device
 */
export const downloadFile = (content: string, filename: string, type: string = 'text/plain') => {
  const element = document.createElement('a');
  element.setAttribute('href', `data:${type};charset=utf-8,${encodeURIComponent(content)}`);
  element.setAttribute('download', filename);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};

/**
 * Create backup in localStorage with timestamp
 */
export const createBackup = (habits: Habit[], meta: { xp: number }) => {
  const backup = {
    timestamp: Date.now(),
    data: exportAsJSON(habits, meta),
  };

  const backups = getAllBackups();
  backups.push(backup);

  // Keep last 10 backups
  if (backups.length > 10) {
    backups.shift();
  }

  window.localStorage.setItem('smart-habit-tracker-backups', JSON.stringify(backups));
  return backup;
};

/**
 * Retrieve all backups from localStorage
 */
export const getAllBackups = (): Array<{ timestamp: number; data: string }> => {
  if (typeof window === 'undefined') return [];

  const stored = window.localStorage.getItem('smart-habit-tracker-backups');
  if (!stored) return [];

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

/**
 * Restore from a backup
 */
export const restoreFromBackup = (backup: { timestamp: number; data: string }) => {
  try {
    const data = JSON.parse(backup.data) as ExportData;
    return data.habits;
  } catch {
    console.error('Failed to restore from backup');
    return null;
  }
};

/**
 * Import habits from exported JSON
 */
export const importFromJSON = (jsonString: string): Habit[] | null => {
  try {
    const data = JSON.parse(jsonString) as ExportData;
    if (!Array.isArray(data.habits)) {
      throw new Error('Invalid habits data');
    }
    return data.habits;
  } catch (error) {
    console.error('Failed to import JSON:', error);
    return null;
  }
};

/**
 * Delete a backup by timestamp
 */
export const deleteBackup = (timestamp: number) => {
  const backups = getAllBackups().filter((b) => b.timestamp !== timestamp);
  window.localStorage.setItem('smart-habit-tracker-backups', JSON.stringify(backups));
};

/**
 * Format backup timestamp to readable date
 */
export const formatBackupDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
