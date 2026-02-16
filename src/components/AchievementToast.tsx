import { motion } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import type { FC } from 'react';

const confettiPieces = Array.from({ length: 12 }, (_, index) => index);

interface AchievementToastProps {
  title: string;
  subtitle: string;
  isVisible: boolean;
  onClose: () => void;
}

const AchievementToast: FC<AchievementToastProps> = ({ title, subtitle, isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-6 right-6 z-50 w-72 overflow-hidden rounded-2xl border border-white/40 bg-white/90 p-4 shadow-lift backdrop-blur dark:border-white/10 dark:bg-slate-900/80"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600" aria-hidden="true">
          <Trophy size={18} />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto flex-shrink-0 rounded-full border border-transparent p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          aria-label="Close achievement notification"
        >
          <X size={14} />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-0">
        {confettiPieces.map((piece) => (
          <span
            key={piece}
            className="absolute h-2 w-2 rounded-full bg-indigo-400/70"
            style={{
              top: `${10 + piece * 6}%`,
              left: `${(piece * 12) % 100}%`,
              transform: `translateY(${piece * 2}px)`,
            }}
            aria-hidden="true"
          />
        ))}
      </div>
    </motion.div>
  );
};

export default AchievementToast;
