import { motion } from 'framer-motion';
import type { FC, ReactNode } from 'react';

interface InsightCardProps {
  title: string;
  children: ReactNode;
}

const InsightCard: FC<InsightCardProps> = ({ title, children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="rounded-2xl border border-white/40 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
        {title}
      </p>
      <div className="mt-3 text-sm text-slate-600 dark:text-slate-200">{children}</div>
    </motion.div>
  );
};

export default InsightCard;
