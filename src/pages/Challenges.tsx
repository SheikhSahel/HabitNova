import { motion } from 'framer-motion';
import type { FC } from 'react';
import Challenges from '../components/Challenges';
import type { Habit } from '../types';

interface ChallengesPageProps {
  habits: Habit[];
}

const ChallengesPage: FC<ChallengesPageProps> = ({ habits }) => {
  return (
    <div className="flex w-full flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Challenges
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Push your streaks
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
          Choose difficulty-based challenges and unlock rewards.
        </p>
      </motion.div>

      <Challenges habits={habits} />
    </div>
  );
};

export default ChallengesPage;
