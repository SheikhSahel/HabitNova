import type { RenderOptions } from '@testing-library/react';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { Habit } from '../types';

/**
 * Test utilities and mock data generators
 */

// Mock habit factory for testing
export const createMockHabit = (overrides?: Partial<Habit>): Habit => ({
  id: 'test-habit-1',
  name: 'Test Habit',
  goal: 3,
  progress: 1,
  streak: 5,
  completedDates: ['2026-02-07', '2026-02-08', '2026-02-09', '2026-02-10', '2026-02-11'],
  createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  lastProgressDate: '2026-02-13',
  ...overrides,
});

// Generate mock habits array
export const createMockHabits = (count: number, overrides?: Partial<Habit>[]): Habit[] => {
  return Array.from({ length: count }, (_, i) =>
    createMockHabit({
      id: `habit-${i}`,
      name: `Habit ${i + 1}`,
      ...(overrides?.[i] || {}),
    }),
  );
};

// Custom render function with providers
export const renderWithProviders = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => {
  return render(ui, { ...options });
};

// Test data generators
export const generateCompletionDates = (days: number): string[] => {
  const dates: string[] = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    dates.push(dateStr);
  }
  return dates;
};

export const generateRandomDates = (maxDays: number, count: number): string[] => {
  const dates: string[] = [];
  const numDates = Math.min(count, maxDays);

  for (let i = 0; i < numDates; i++) {
    const randomDaysAgo = Math.floor(Math.random() * maxDays);
    const date = new Date(Date.now() - randomDaysAgo * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    if (!dates.includes(dateStr)) {
      dates.push(dateStr);
    }
  }

  return dates;
};

// Assertion helpers
export const expectHabitToEqual = (habit: Habit, expected: Partial<Habit>) => {
  Object.entries(expected).forEach(([key, value]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((habit as any)[key]).toEqual(value);
  });
};

// Mock date helpers (for Jest environment)
export const setTestDate = (dateString: string) => {
  const date = new Date(dateString);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const DateMock = jest.fn(() => date) as any;
  globalThis.Date = DateMock as unknown as typeof Date;
};

export const resetDate = () => {
  globalThis.Date = Date;
};
