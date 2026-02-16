import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { FC } from 'react';
import { generateInsights } from '../../utils/aiInsightsGenerator';
import type { AnalyticsData, TrendData, Habit } from '../../types';
import type { Variants } from 'framer-motion';

const itemVariants: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: (index: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: index * 0.05, duration: 0.3 },
  }),
};

interface SmartSuggestionsProps {
  analytics: AnalyticsData;
  habits: Habit[];
  trend: TrendData;
}

const SmartSuggestions: FC<SmartSuggestionsProps> = ({ analytics, habits, trend }) => {
  const insights = generateInsights({
    ...analytics,
    habits,
    trend,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl border border-white/40 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
    >
      <div className="absolute -right-12 -top-12 h-24 w-24 rounded-full bg-indigo-400/20 blur-2xl" />
      <div className="flex items-center gap-2 text-slate-900 dark:text-white">
        <Sparkles size={16} />
        <p className="text-sm font-semibold">Smart AI Insights</p>
      </div>
      <p className="mt-2 text-xs text-slate-400 dark:text-slate-300">
        Insights are generated from your habit history and trends.
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {insights.map((insight, index) => (
          <motion.div
            key={insight}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={itemVariants}
            className="rounded-xl border border-white/40 bg-white/70 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/10 dark:text-slate-100"
          >
            {insight}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default SmartSuggestions;
