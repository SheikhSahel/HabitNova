import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { FC } from 'react';
import { calculateProductivityScore, calculateProductivityTrend } from '../../utils/productivityCalculator';
import type { Habit } from '../../types';

const ringColors: { [key: string]: string } = {
  low: '#f43f5e',
  steady: '#f59e0b',
  high: '#10b981',
};

interface ProductivityScoreProps {
  habits: Habit[];
  weeklyConsistency: number;
}

const ProductivityScore: FC<ProductivityScoreProps> = ({ habits, weeklyConsistency }) => {
  const { totalScore, band } = calculateProductivityScore(habits, weeklyConsistency);
  const trend = calculateProductivityTrend(habits);

  const size = 140;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (totalScore / 100) * circumference;

  const ringColor =
    band === 'High' ? ringColors.high : band === 'Steady' ? ringColors.steady : ringColors.low;

  const TrendIcon = trend.direction === 'up' ? ArrowUpRight : ArrowDownRight;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Productivity Score
        </p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-200">
          Weighted by streaks, consistency, and difficulty.
        </p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <svg width={size} height={size}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="rgba(148, 163, 184, 0.25)"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={ringColor}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold text-slate-900 dark:text-white">{totalScore}</span>
            <span className="text-xs uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
              {band}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-200">
          <div className="flex items-center gap-2">
            <TrendIcon
              size={16}
              className={trend.direction === 'up' ? 'text-emerald-500' : 'text-rose-500'}
            />
            <span>{Math.abs(trend.deltaPct)}% vs last week</span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-300">
            {trend.lastWeekTotal} completions this week
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductivityScore;
