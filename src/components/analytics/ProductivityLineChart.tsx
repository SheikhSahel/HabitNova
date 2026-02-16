import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion } from 'framer-motion';
import type { FC } from 'react';

interface MonthlySeries {
  date: string;
  count: number;
}

interface ProductivityLineChartProps {
  data: MonthlySeries[];
}

const ProductivityLineChart: FC<ProductivityLineChartProps> = ({ data }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="h-72 rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
    >
      <div className="mb-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Monthly Progress</p>
        <p className="text-xs text-slate-400 dark:text-slate-300">Last 30 days</p>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} hide />
          <YAxis stroke="#cbd5f5" tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ stroke: '#6366f1', strokeWidth: 1 }}
            contentStyle={{
              borderRadius: 12,
              border: 'none',
              background: 'rgba(15, 23, 42, 0.9)',
              color: '#f8fafc',
              fontSize: 12,
            }}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#lineGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default ProductivityLineChart;
