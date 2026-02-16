import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import type { FC } from 'react';
import type { Habit } from '../types';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  totalXP: number;
  level: number;
  longestStreak: number;
  completionRate: number;
}

interface LeaderboardProps {
  habits: Habit[];
  currentUser?: {
    id: string;
    name: string;
    xp: number;
    level: number;
  };
}

const getMedalColor = (rank: number): string => {
  if (rank === 1) return 'text-yellow-500';
  if (rank === 2) return 'text-slate-400';
  if (rank === 3) return 'text-orange-500';
  return 'text-slate-300';
};

const getMedalEmoji = (rank: number): string => {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return '•';
};

// Mock leaderboard data - in production, this would come from backend
const mockLeaderboardData: LeaderboardEntry[] = [
  {
    rank: 1,
    userId: 'user1',
    username: 'Sarah Chen',
    totalXP: 3850,
    level: 12,
    longestStreak: 45,
    completionRate: 94,
  },
  {
    rank: 2,
    userId: 'user2',
    username: 'Marcus Johnson',
    totalXP: 3620,
    level: 11,
    longestStreak: 38,
    completionRate: 89,
  },
  {
    rank: 3,
    userId: 'user3',
    username: 'Elena Rodriguez',
    totalXP: 3450,
    level: 11,
    longestStreak: 42,
    completionRate: 87,
  },
  {
    rank: 4,
    userId: 'user4',
    username: 'Alex Kumar',
    totalXP: 3200,
    level: 10,
    longestStreak: 28,
    completionRate: 82,
  },
  {
    rank: 5,
    userId: 'user5',
    username: 'Jordan Walsh',
    totalXP: 2890,
    level: 9,
    longestStreak: 21,
    completionRate: 78,
  },
];

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (index: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: index * 0.05, duration: 0.3 },
  }),
};

const Leaderboard: FC<LeaderboardProps> = ({ habits, currentUser }) => {
  const totalCompletions = habits.reduce((sum, habit) => sum + habit.completedDates.length, 0);
  const avgStreak = habits.length > 0 ? Math.round(habits.reduce((sum, h) => sum + h.streak, 0) / habits.length) : 0;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3">
          <Trophy size={24} className="text-amber-500" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">Leaderboard</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Compete with friends and climb the rankings
            </p>
          </div>
        </div>
      </motion.div>

      {/* User Stats Summary */}
      {currentUser && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-indigo-50 p-4 dark:border-brand-500/20 dark:from-brand-500/10 dark:to-indigo-500/10"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
            Your Performance
          </p>
          <div className="mt-3 grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-300">Total Completions</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">{totalCompletions}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-300">Avg Streak</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">{avgStreak}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-300">Active Habits</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">{habits.length}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Leaderboard Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="space-y-2 rounded-2xl border border-white/50 bg-white/70 p-0 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
      >
        {/* Header Row */}
        <div className="flex items-center gap-4 border-b border-slate-200 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:text-slate-400">
          <div className="w-8 text-center">Rank</div>
          <div className="flex-1">Player</div>
          <div className="w-20 text-center">Level</div>
          <div className="w-20 text-center">Streak</div>
          <div className="w-24 text-center">XP</div>
          <div className="w-20 text-center">Rate</div>
        </div>

        {/* Leaderboard Entries */}
        <div className="divide-y divide-slate-200 px-2 py-2 dark:divide-white/10">
          {mockLeaderboardData.map((entry, index) => (
            <motion.div
              key={entry.userId}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={itemVariants}
              className={`flex items-center gap-4 rounded-xl px-4 py-4 transition ${
                entry.rank <= 3
                  ? 'bg-gradient-to-r from-yellow-50/40 to-orange-50/40 dark:from-amber-500/5 dark:to-orange-500/5'
                  : 'hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <div className="flex w-8 items-center justify-center">
                <span className={`text-lg font-bold ${getMedalColor(entry.rank)}`}>
                  {entry.rank <= 3 ? getMedalEmoji(entry.rank) : entry.rank}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white">{entry.username}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Level {entry.level}</p>
              </div>

              <div className="w-20 text-center">
                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                  {entry.level}
                </span>
              </div>

              <div className="w-20 text-center">
                <div className="flex items-center justify-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-600 dark:bg-orange-500/10 dark:text-orange-300">
                  🔥 {entry.longestStreak}
                </div>
              </div>

              <div className="w-24 text-center">
                <p className="font-semibold text-indigo-600 dark:text-indigo-400">{entry.totalXP}</p>
              </div>

              <div className="w-20 text-center">
                <div className="flex h-6 items-center justify-center rounded-full bg-emerald-100 px-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  {entry.completionRate}%
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
      >
        <p className="font-semibold text-slate-900 dark:text-slate-100">💡 Leaderboard Tips</p>
        <ul className="mt-2 space-y-1 text-xs">
          <li>• Climb the leaderboard by completing habits consistently</li>
          <li>• Earn XP for every habit completion</li>
          <li>• Longer streaks earn bonus XP multipliers</li>
          <li>• Leaderboard resets monthly with seasonal rewards</li>
        </ul>
      </motion.div>
    </div>
  );
};

export default Leaderboard;
