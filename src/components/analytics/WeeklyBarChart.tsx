import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion } from 'framer-motion';
import type { FC } from 'react';

interface WeeklyData {
  date: string;
  count: number;
}

interface WeeklyBarChartProps {
  data: WeeklyData[];
}

const WeeklyBarChart: FC<WeeklyBarChartProps> = ({ data }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="h-72 rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Weekly Completions</p>
          <p className="text-xs text-slate-400 dark:text-slate-300">Last 7 days</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={data} barSize={28}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
          <YAxis stroke="#cbd5f5" tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
            contentStyle={{
              borderRadius: 12,
              border: 'none',
              background: 'rgba(15, 23, 42, 0.9)',
              color: '#f8fafc',
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default WeeklyBarChart;
