import { motion } from 'framer-motion';
import { CheckCircle, PlayCircle } from 'lucide-react';
import { useMemo, useState, type FC } from 'react';
import type { HabitsContextValue } from '../types';
import { buildDemoHabits } from '../utils/demoData';

interface WalkthroughProps {
  habitsData: HabitsContextValue;
}

const Walkthrough: FC<WalkthroughProps> = ({ habitsData }) => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = useMemo(
    () => [
      'Add your first habit with a clear, measurable goal.',
      'Complete a habit to earn XP and build a streak.',
      'Review insights and adjust goals based on momentum.',
      'Export your habit journal and share your results.',
    ],
    [],
  );

  const handleLoadDemo = () => {
    if (habitsData.replaceHabits) {
      habitsData.replaceHabits(buildDemoHabits());
    }
  };

  return (
    <div className="flex w-full flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Walkthrough
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Interactive demo tour
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
          Follow the guided steps to see how the platform builds momentum.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/50 bg-white/70 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <PlayCircle size={18} />
            <p className="text-sm font-semibold">Step-by-step tour</p>
          </div>
          <div className="mt-4 space-y-3">
            {steps.map((step, index) => (
              <button
                key={step}
                type="button"
                onClick={() => setActiveStep(index)}
                className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                  activeStep === index
                    ? 'border-brand-200 bg-brand-50 text-slate-900 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-white'
                    : 'border-white/60 bg-white/60 text-slate-600 hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                }`}
              >
                <CheckCircle size={16} className="mt-0.5 text-brand-500" />
                {step}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/50 bg-white/70 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Demo dataset</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Load curated demo habits to showcase analytics, streaks, and challenges.
          </p>
          <button
            type="button"
            onClick={handleLoadDemo}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
          >
            Load demo data
          </button>
          <p className="mt-3 text-xs text-slate-400 dark:text-slate-300">
            This will overwrite current local habits.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Walkthrough;
