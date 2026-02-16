import type { Meta, StoryObj } from '@storybook/react';
import HabitCard from '../components/HabitCard';

const meta: Meta<typeof HabitCard> = {
  title: 'Cards/HabitCard',
  component: HabitCard,
  args: {
    habit: {
      id: 'habit-1',
      name: 'Morning Focus',
      goal: 3,
      progress: 1,
      streak: 7,
      completedDates: ['2026-02-11', '2026-02-12', '2026-02-13'],
      createdAt: '2026-02-01T08:30:00Z',
      lastProgressDate: '2026-02-13',
      updatedAt: Date.now(),
    },
    onComplete: () => true,
    onDelete: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof HabitCard>;

export const Default: Story = {};

export const Completed: Story = {
  args: {
    habit: {
      id: 'habit-2',
      name: 'Read 20 pages',
      goal: 1,
      progress: 1,
      streak: 12,
      completedDates: ['2026-02-13'],
      createdAt: '2026-01-20T06:00:00Z',
      lastProgressDate: '2026-02-13',
      updatedAt: Date.now(),
    },
  },
};
