/* cspell:words journaling */
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState } from 'react';
import type { FC } from 'react';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; goal: number }) => void;
}

const AddHabitModal: FC<AddHabitModalProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('3');
  const [error, setError] = useState('');

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setError('Please enter a habit name.');
      return;
    }

    if (!goal || Number(goal) < 1) {
      setError('Daily goal must be at least 1.');
      return;
    }

    onSave({ name: name.trim(), goal: Number(goal) });
    setName('');
    setGoal('3');
    setError('');
    onClose();
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  const errorId = error ? 'form-error' : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-6 backdrop-blur dark:bg-slate-900/70"
      onMouseDown={handleClose}
      role="presentation"
    >
      <motion.div
        onMouseDown={(event) => event.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-md rounded-2xl border border-white/50 bg-white/90 p-6 shadow-lift backdrop-blur dark:border-white/10 dark:bg-slate-900/90 focus:outline-none focus:ring-2 focus:ring-cyan-400"
        role="dialog"
        aria-labelledby="modal-title"
        aria-modal="true"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 id="modal-title" className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Add a new habit
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Keep it focused and measurable for daily success.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-transparent p-2 text-slate-400 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 dark:hover:border-white/10 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close add habit dialog"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" onKeyDown={handleKeyDown}>
          <div>
            <label htmlFor="habit-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Habit name
              <span className="text-rose-500" aria-label="required">
                {' '}
                *
              </span>
            </label>
            <input
              type="text"
              id="habit-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError('');
              }}
              placeholder="Hydrate, deep work, journaling..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800 shadow-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
              maxLength={40}
              aria-describedby={errorId}
              aria-invalid={Boolean(error)}
              required
            />
          </div>
          <div>
            <label htmlFor="daily-goal" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Daily goal
              <span className="text-rose-500" aria-label="required">
                {' '}
                *
              </span>
            </label>
            <input
              type="number"
              id="daily-goal"
              value={goal}
              onChange={(event) => {
                setGoal(event.target.value);
                if (error) setError('');
              }}
              min={1}
              max={99}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800 shadow-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
              aria-describedby={errorId}
              aria-invalid={Boolean(error)}
              required
            />
          </div>

          {error && (
            <div
              id="form-error"
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-400 dark:bg-white dark:text-slate-900"
            >
              Save Habit
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AddHabitModal;
