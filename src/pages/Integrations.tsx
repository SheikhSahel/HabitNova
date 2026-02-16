import { motion } from 'framer-motion';
import { Calendar, Link2, Watch } from 'lucide-react';
import type { FC } from 'react';
import type { HabitsContextValue } from '../types';

interface IntegrationsProps {
  habitsData: HabitsContextValue;
}

const Integrations: FC<IntegrationsProps> = ({ habitsData }) => {
  const totalHabits = habitsData.habits.length;

  return (
    <div className="flex w-full flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Integrations
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Connect your ecosystem
        </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Calendar sync, wearable data, and social accountability for {totalHabits} habits.
          </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Calendar size={18} />
            <p className="text-sm font-semibold">Calendar sync</p>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Push reminders to Google Calendar and Outlook.
          </p>
          <button
            type="button"
            disabled
            className="mt-4 w-full rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300"
          >
            Coming soon
          </button>
        </div>

        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Watch size={18} />
            <p className="text-sm font-semibold">Wearable signals</p>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Pull steps, sleep, and recovery data from Apple Health or Fitbit.
          </p>
          <button
            type="button"
            disabled
            className="mt-4 w-full rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300"
          >
            Connect device
          </button>
        </div>

        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Link2 size={18} />
            <p className="text-sm font-semibold">Accountability circle</p>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Share progress with friends and keep streaks visible.
          </p>
          <button
            type="button"
            disabled
            className="mt-4 w-full rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300"
          >
            Invite teammates
          </button>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
