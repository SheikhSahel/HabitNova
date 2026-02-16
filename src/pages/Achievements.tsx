import { motion } from 'framer-motion';
import { Medal, Trophy } from 'lucide-react';
import type { FC } from 'react';
import type { LevelData } from '../types';

interface AchievementsProps {
  levelData: LevelData;
  totalHabits?: number;
}

const Achievements: FC<AchievementsProps> = ({ levelData, totalHabits }) => {
  const { level, xp, xpToNext, progressPct } = levelData;

  return (
    <div className="flex w-full flex-col gap-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Achievements
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Level up your rituals
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
          Earn XP for every completion and unlock new levels.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="rounded-2xl border border-white/50 bg-white/70 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <Trophy size={22} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">Level</p>
            <p className="text-2xl font-semibold text-slate-900 dark:text-white">{level}</p>
          </div>
        </div>
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300">
            <span>{xp} XP</span>
            <span>{xpToNext} XP to next level</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <Medal size={18} className="text-indigo-500" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Consistency Builder</p>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-300">Maintain 3 habits for a week.</p>
        </div>
        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <Medal size={18} className="text-violet-500" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Momentum Keeper</p>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-300">Reach a 7-day streak on any habit.</p>
        </div>
        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <Medal size={18} className="text-emerald-500" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Habit Strategist</p>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-300">Track {totalHabits || 1}+ habits consistently.</p>
        </div>
      </div>
    </div>
  );
};

export default Achievements;
