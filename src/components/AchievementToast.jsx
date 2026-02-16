import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';

const confettiPieces = Array.from({ length: 12 }, (_, index) => index);

const AchievementToast = ({ title, subtitle, isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="fixed bottom-6 right-6 z-50 w-72 overflow-hidden rounded-2xl border border-white/40 bg-white/90 p-4 shadow-lift backdrop-blur dark:border-white/10 dark:bg-slate-900/80"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <Trophy size={18} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto text-xs font-semibold text-slate-400 transition hover:text-slate-600 dark:text-slate-300"
        >
          Close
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
          />
        ))}
      </div>
    </motion.div>
  );
};

export default AchievementToast;
