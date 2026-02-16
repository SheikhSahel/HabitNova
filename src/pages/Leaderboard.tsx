import { motion } from 'framer-motion';
import type { FC } from 'react';
import Leaderboard from '../components/Leaderboard';
import type { Habit, LevelData } from '../types';

interface LeaderboardPageProps {
  habits: Habit[];
  levelData: LevelData;
}

const LeaderboardPage: FC<LeaderboardPageProps> = ({ habits, levelData }) => {
  const currentUser = {
    id: 'current-user',
    name: 'You',
    xp: levelData.xp,
    level: levelData.level,
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Community
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Leaderboard standings
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
          See how your momentum stacks up with the community.
        </p>
      </motion.div>

      <Leaderboard habits={habits} currentUser={currentUser} />
    </div>
  );
};

export default LeaderboardPage;
