import { format, subDays } from 'date-fns';
import type { Habit } from '../types';

const buildDates = (days: number): string[] =>
  Array.from({ length: days }, (_, index) => format(subDays(new Date(), index), 'yyyy-MM-dd'));

export const buildDemoHabits = (): Habit[] => {
  const dates = buildDates(10);

  return [
    {
      id: 'demo-1',
      name: 'Morning focus block',
      goal: 1,
      progress: 1,
      streak: 8,
      completedDates: dates.slice(0, 8),
      createdAt: new Date().toISOString(),
      lastProgressDate: dates[0],
      difficulty: 'medium',
      category: 'Focus',
      updatedAt: Date.now(),
    },
    {
      id: 'demo-2',
      name: 'Hydration',
      goal: 3,
      progress: 2,
      streak: 5,
      completedDates: dates.slice(0, 5),
      createdAt: new Date().toISOString(),
      lastProgressDate: dates[0],
      difficulty: 'easy',
      category: 'Health',
      updatedAt: Date.now(),
    },
    {
      id: 'demo-3',
      name: 'Evening review',
      goal: 1,
      progress: 1,
      streak: 3,
      completedDates: dates.slice(0, 3),
      createdAt: new Date().toISOString(),
      lastProgressDate: dates[1],
      difficulty: 'easy',
      category: 'Reflection',
      updatedAt: Date.now(),
    },
  ];
};
