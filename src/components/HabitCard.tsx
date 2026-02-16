import { motion } from 'framer-motion';
import { Flame, Sparkles, Trash2 } from 'lucide-react';
import { memo, useEffect, useMemo, useState, type FC } from 'react';
import Badge from './Badge';
import ProgressRing from './ProgressRing';
import type { Habit } from '../types';

const getBadgeTier = (streak: number): 'bronze' | 'silver' | 'gold' | null => {
  if (streak >= 30) return 'gold';
  if (streak >= 7) return 'silver';
  if (streak >= 3) return 'bronze';
  return null;
};

export interface HabitCardProps {
  habit: Habit;
  onComplete: (id: string) => boolean;
  onDelete: (id: string) => void;
}

const HabitCardBase: FC<HabitCardProps> = ({ habit, onComplete, onDelete }) => {
  const [celebrate, setCelebrate] = useState(false);

  const percentage = useMemo(() => {
    if (!habit.goal) return 0;
    return Math.round((habit.progress / habit.goal) * 100);
  }, [habit.goal, habit.progress]);

  const badgeTier = useMemo(() => getBadgeTier(habit.streak), [habit.streak]);

  useEffect(() => {
    if (!celebrate) return undefined;
    const timer = setTimeout(() => setCelebrate(false), 1200);
    return () => clearTimeout(timer);
  }, [celebrate]);

  const handleComplete = () => {
    const reached = onComplete(habit.id);
    if (reached) {
      setCelebrate(true);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="relative flex h-full flex-col gap-5 rounded-2xl border border-white/40 bg-white/80 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{habit.name}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
            Goal {habit.progress} / {habit.goal}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(habit.id)}
          className="rounded-full border border-transparent p-2 text-slate-400 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-600 dark:hover:border-white/10 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label={`Delete ${habit.name}`}
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="relative flex items-center justify-center">
        <ProgressRing progress={percentage} />
        <div className="absolute flex flex-col items-center">
          <span className="text-2xl font-semibold text-slate-900 dark:text-white">{percentage}%</span>
          <span className="text-xs uppercase tracking-widest text-slate-400 dark:text-slate-300">Today</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-200">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-orange-600 dark:bg-orange-500/10 dark:text-orange-300">
            <Flame size={14} />
            <span className="text-xs font-semibold">{habit.streak} day streak</span>
          </div>
        </div>
        <Badge tier={badgeTier} />
      </div>

      <div className="mt-auto flex items-center gap-3">
        <button
          type="button"
          onClick={handleComplete}
          disabled={habit.progress >= habit.goal}
          className="flex-1 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          {habit.progress >= habit.goal ? 'Completed' : 'Complete'}
        </button>
      </div>

      {celebrate && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 8 }}
          animate={{ opacity: [0, 1, 0], scale: [0.6, 1.1, 1.4], y: [8, -6, -16] }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="pointer-events-none absolute right-5 top-5 flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600 shadow dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          <Sparkles size={14} />
          Goal reached!
        </motion.div>
      )}
    </motion.div>
  );
};

HabitCardBase.displayName = 'HabitCard';

const HabitCard = memo(HabitCardBase) as FC<HabitCardProps>;

export default HabitCard;
