import { motion } from 'framer-motion';
import type { FC } from 'react';
import type { HeatmapDay } from '../../types';

const getIntensityClass = (count: number): string => {
  if (count >= 4) return 'bg-indigo-500/90';
  if (count >= 3) return 'bg-indigo-400/80';
  if (count >= 2) return 'bg-indigo-300/80';
  if (count >= 1) return 'bg-indigo-200/80';
  return 'bg-slate-100/70 dark:bg-white/10';
};

interface CompletionHeatmapProps {
  data: HeatmapDay[];
}

const CompletionHeatmap: FC<CompletionHeatmapProps> = ({ data }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Completion Heatmap</p>
          <p className="text-xs text-slate-400 dark:text-slate-300">Last 30 days</p>
        </div>
      </div>
      <div className="grid grid-cols-10 gap-2">
        {data.map((day) => (
          <div
            key={day.date}
            title={`${day.label}: ${day.count} completed`}
            className={`h-6 w-6 rounded-md ${getIntensityClass(day.count)} shadow-sm transition`}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-300">
        <span>Less</span>
        <span className="h-3 w-3 rounded bg-slate-100/70 dark:bg-white/10" />
        <span className="h-3 w-3 rounded bg-indigo-200/80" />
        <span className="h-3 w-3 rounded bg-indigo-300/80" />
        <span className="h-3 w-3 rounded bg-indigo-400/80" />
        <span className="h-3 w-3 rounded bg-indigo-500/90" />
        <span>More</span>
      </div>
    </motion.div>
  );
};

export default CompletionHeatmap;
