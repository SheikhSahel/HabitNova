import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useMemo, useState } from 'react';
import type { FC } from 'react';
import AddHabitModal from '../components/AddHabitModal';
import AnimatedNumber from '../components/AnimatedNumber';
import HabitCard from '../components/HabitCard';
import Header from '../components/Header';
import VirtualHabitGrid from '../components/VirtualHabitGrid';
import type { Habit, HabitSummary } from '../types';

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.06, duration: 0.3, ease: 'easeOut' },
  }),
};

interface DashboardProps {
  habitsData: {
    habits: Habit[];
    addHabit: (data: { name: string; goal: number }) => void;
    deleteHabit: (id: string) => void;
    completeHabit: (id: string) => boolean;
    summary: HabitSummary;
  };
}

interface SummaryItem {
  label: string;
  value: number;
}

const Dashboard: FC<DashboardProps> = ({ habitsData }) => {
  const { habits, addHabit, deleteHabit, completeHabit, summary } = habitsData;
  const [isModalOpen, setIsModalOpen] = useState(false);

  const summaryItems = useMemo<SummaryItem[]>(
    () => [
      { label: 'Total Habits', value: summary.total },
      { label: 'Completed Today', value: summary.completedToday },
      { label: 'Longest Streak', value: summary.longestStreak },
    ],
    [summary],
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <Header onAdd={() => setIsModalOpen(true)} />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryItems.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/60 bg-white/80 p-5 shadow-soft dark:border-white/10 dark:bg-white/5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
              {item.label}
            </p>
            <p className="mt-3 font-display text-3xl font-semibold text-slate-900 dark:text-white">
              <AnimatedNumber value={item.value} />
            </p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Your habits</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Track daily progress and keep momentum with streaks.
            </p>
          </div>
        </div>

        {habits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-10 text-center shadow-soft dark:border-white/10 dark:bg-white/5">
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              No habits yet
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
              Add your first habit to start building a streak.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-5 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-700"
            >
              Create Habit
            </button>
          </div>
        ) : habits.length > 18 ? (
          <VirtualHabitGrid habits={habits} onComplete={completeHabit} onDelete={deleteHabit} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {habits.map((habit, index) => (
              <motion.div
                key={habit.id}
                custom={index}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
              >
                <HabitCard
                  habit={habit}
                  onComplete={completeHabit}
                  onDelete={deleteHabit}
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <AddHabitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={addHabit}
      />
    </div>
  );
};

export default Dashboard;
