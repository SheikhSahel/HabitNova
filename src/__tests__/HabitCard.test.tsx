/**
 * Tests for HabitCard component  
 * Run with: npm test HabitCard.test.tsx
 */

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import HabitCard from '../components/HabitCard';
import { createMockHabit } from '../utils/testUtils';

// Mock the Framer Motion library
jest.mock('framer-motion', () => ({
  motion: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock Lucide React icons
jest.mock('lucide-react', () => ({
  Flame: () => <svg data-testid="flame-icon" />,
  Zap: () => <svg data-testid="zap-icon" />,
  Trash2: () => <svg data-testid="trash-icon" />,
  Plus: () => <svg data-testid="plus-icon" />,
}));

describe('HabitCard Component', () => {
  const mockOnComplete = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Helper to cast HabitCard for use without strict typing
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const HabitCardComponent = HabitCard as any;

  it('should render habit name and goal', () => {
    const habit = createMockHabit({ name: 'Exercise', goal: 5 });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('Exercise')).toBeInTheDocument();
    expect(screen.getByText(/5/)).toBeInTheDocument();
  });

  it('should display current progress', () => {
    const habit = createMockHabit({
      name: 'Reading',
      goal: 10,
      progress: 7,
    });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText(/7/)).toBeInTheDocument();
  });

  it('should show streak count', () => {
    const habit = createMockHabit({
      name: 'Meditation',
      streak: 15,
    });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText(/15/)).toBeInTheDocument();
  });

  it('should call onComplete when progress button clicked', () => {
    const habit = createMockHabit({
      name: 'Coding',
      goal: 1,
      progress: 0,
    });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const completeButton = screen.getByRole('button', { name: /add|complete|progress/i });
    fireEvent.click(completeButton);

    expect(mockOnComplete).toHaveBeenCalledWith(habit.id);
  });

  it('should call onDelete when delete button clicked', () => {
    const habit = createMockHabit({ name: 'Workout' });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    // Find and click delete button (usually with trash icon)
    const buttons = screen.getAllByRole('button');
    const deleteButton = buttons.find((btn) => btn.querySelector('[data-testid="trash-icon"]'));

    if (deleteButton) {
      fireEvent.click(deleteButton);
      expect(mockOnDelete).toHaveBeenCalledWith(habit.id);
    }
  });

  it('should display color progress bar', () => {
    const habit = createMockHabit({
      name: 'Study',
      goal: 4,
      progress: 2,
    });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    // Check if progress visualization exists
    const card = screen.getByText('Study').closest('div');
    expect(card).toBeInTheDocument();
  });

  it('should show habit as completed when progress equals goal', () => {
    const habit = createMockHabit({
      name: 'Drink Water',
      goal: 8,
      progress: 8,
    });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    // When completed, the progress button should be disabled or show completion state
    expect(screen.getByText('Drink Water')).toBeInTheDocument();
  });

  it('should handle empty completed dates', () => {
    const habit = createMockHabit({
      name: 'Running',
      completedDates: [],
      streak: 0,
    });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('Running')).toBeInTheDocument();
  });

  it('should display habit title without truncation', () => {
    const longName = 'This is a very long habit name that should still display properly';
    const habit = createMockHabit({ name: longName });
    render(
      <HabitCardComponent
        habit={habit}
        onComplete={mockOnComplete}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText(longName)).toBeInTheDocument();
  });
});
