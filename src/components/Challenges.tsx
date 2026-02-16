import { motion } from 'framer-motion';
import { Lock, Star, Zap } from 'lucide-react';
import { useState } from 'react';
import type { FC } from 'react';
import type { Habit } from '../types';

type ChallengeDifficulty = 'easy' | 'medium' | 'hard' | 'legendary';

interface Challenge {
  id: string;
  name: string;
  description: string;
  difficulty: ChallengeDifficulty;
  durationDays: number;
  target: number;
  reward: {
    xp: number;
    badge: string;
  };
  status: 'available' | 'in-progress' | 'completed';
  progress?: number;
  participants?: number;
}

interface ChallengesProps {
  habits: Habit[];
}

const difficultyColors: { [key in ChallengeDifficulty]: { bg: string; text: string; icon: string } } = {
  easy: { bg: 'bg-emerald-100/80 dark:bg-emerald-500/20', text: 'text-emerald-700 dark:text-emerald-300', icon: '🌱' },
  medium: {
    bg: 'bg-amber-100/80 dark:bg-amber-500/20',
    text: 'text-amber-700 dark:text-amber-300',
    icon: '⚡',
  },
  hard: {
    bg: 'bg-rose-100/80 dark:bg-rose-500/20',
    text: 'text-rose-700 dark:text-rose-300',
    icon: '🔥',
  },
  legendary: {
    bg: 'bg-violet-100/80 dark:bg-violet-500/20',
    text: 'text-violet-700 dark:text-violet-300',
    icon: '⭐',
  },
};

// Mock challenges data
const mockChallenges: Challenge[] = [
  {
    id: 'c1',
    name: 'Week of Consistency',
    description: 'Complete your habits 5 days this week',
    difficulty: 'easy',
    durationDays: 7,
    target: 5,
    reward: { xp: 150, badge: '🎯' },
    status: 'in-progress',
    progress: 3,
  },
  {
    id: 'c2',
    name: 'The 30-Day Grind',
    description: 'Maintain a 30-day streak on any habit',
    difficulty: 'hard',
    durationDays: 30,
    target: 30,
    reward: { xp: 500, badge: '🏆' },
    status: 'available',
  },
  {
    id: 'c3',
    name: 'Habit Master',
    description: 'Complete all your daily habits for 7 consecutive days',
    difficulty: 'medium',
    durationDays: 7,
    target: 7,
    reward: { xp: 300, badge: '👑' },
    status: 'available',
    participants: 234,
  },
  {
    id: 'c4',
    name: 'Legend Status',
    description: 'Reach Level 20 and maintain 5 active habits',
    difficulty: 'legendary',
    durationDays: 60,
    target: 20,
    reward: { xp: 1000, badge: '✨' },
    status: 'available',
    participants: 18,
  },
  {
    id: 'c5',
    name: 'Early Bird',
    description: 'Complete 10 habits before 9 AM',
    difficulty: 'easy',
    durationDays: 14,
    target: 10,
    reward: { xp: 200, badge: '🌅' },
    status: 'available',
  },
  {
    id: 'c6',
    name: 'Streak Flame',
    description: 'Reach a 20-day streak on your top habit',
    difficulty: 'medium',
    durationDays: 20,
    target: 20,
    reward: { xp: 350, badge: '🔥' },
    status: 'available',
    participants: 456,
  },
];

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.05, duration: 0.3 },
  }),
};

const Challenges: FC<ChallengesProps> = ({ habits }) => {
  const totalHabits = habits.length;
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'available' | 'in-progress' | 'completed'>('all');
  const [acceptedChallenges, setAcceptedChallenges] = useState<string[]>(['c1']);

  const filteredChallenges = mockChallenges.filter((challenge) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'available') return challenge.status === 'available';
    if (selectedFilter === 'in-progress') return challenge.status === 'in-progress' || acceptedChallenges.includes(challenge.id);
    if (selectedFilter === 'completed') return challenge.status === 'completed';
    return true;
  });

  const handleAcceptChallenge = (challengeId: string) => {
    setAcceptedChallenges([...acceptedChallenges, challengeId]);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3">
          <Zap size={24} className="text-amber-500" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">Challenges</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Push your limits and earn exclusive rewards across {totalHabits} habits
            </p>
          </div>
        </div>
      </motion.div>

      {/* Filter Tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-white/5"
      >
        {(['all', 'available', 'in-progress', 'completed'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setSelectedFilter(filter)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
              selectedFilter === filter
                ? 'bg-white text-slate-900 shadow-sm dark:bg-white/20 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1).replace(/-/g, ' ')}
          </button>
        ))}
      </motion.div>

      {/* Challenges Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="grid gap-4 lg:grid-cols-2"
      >
        {filteredChallenges.map((challenge, index) => {
          const isAccepted = acceptedChallenges.includes(challenge.id);
          const colors = difficultyColors[challenge.difficulty];

          return (
            <motion.div
              key={challenge.id}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={itemVariants}
              className="group rounded-2xl border border-white/50 bg-white/70 p-6 shadow-soft backdrop-blur transition hover:border-white/80 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{colors.icon}</span>
                    <div>
                      <h3 className="font-display font-semibold text-slate-900 dark:text-white">{challenge.name}</h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {challenge.durationDays}-day challenge
                      </p>
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
                >
                  {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">{challenge.description}</p>

              {/* Progress Bar */}
              {challenge.progress !== undefined && (
                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Progress</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {challenge.progress} / {challenge.target}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <motion.div
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${(challenge.progress / challenge.target) * 100}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              )}

              {/* Reward Info */}
              <div className="mt-4 flex items-center gap-4 rounded-xl bg-slate-50/50 px-3 py-2 dark:bg-white/5">
                <div className="flex items-center gap-1">
                  <Star size={14} className="text-amber-500" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{challenge.reward.xp} XP</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-lg">{challenge.reward.badge}</span>
                  <span className="text-slate-600 dark:text-slate-400">Badge</span>
                </div>
                {challenge.participants && (
                  <div className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                    {challenge.participants.toLocaleString()} joined
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="mt-4">
                {challenge.status === 'completed' ? (
                  <button
                    disabled
                    className="w-full rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    ✓ Completed
                  </button>
                ) : isAccepted ? (
                  <button
                    disabled
                    className="w-full rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
                  >
                    In Progress
                  </button>
                ) : (
                  <button
                    onClick={() => handleAcceptChallenge(challenge.id)}
                    className="w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                  >
                    Accept Challenge
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Empty State */}
      {filteredChallenges.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-12 text-center shadow-soft dark:border-white/10 dark:bg-white/5"
        >
          <Lock size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
            No {selectedFilter === 'all' ? '' : selectedFilter} challenges
          </p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {selectedFilter === 'available' && 'Check back soon for new challenges!'}
            {selectedFilter === 'in-progress' && 'Accept a challenge to get started'}
            {selectedFilter === 'completed' && 'Complete challenges to earn rewards'}
          </p>
        </motion.div>
      )}

      {/* Pro Tips */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
      >
        <p className="font-semibold text-slate-900 dark:text-slate-100">🎮 Challenge Tips</p>
        <ul className="mt-2 space-y-1 text-xs">
          <li>• Complete challenges to earn badges and climb the leaderboard</li>
          <li>• Harder challenges reward more XP and exclusive badges</li>
          <li>• Join community challenges and compete with friends</li>
          <li>• Seasonal challenges reset monthly with new rewards</li>
        </ul>
      </motion.div>
    </div>
  );
};

export default Challenges;
