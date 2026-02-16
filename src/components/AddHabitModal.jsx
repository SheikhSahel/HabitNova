import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState } from 'react';

const AddHabitModal = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(3);
  const [error, setError] = useState('');

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event) => {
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
    setGoal(3);
    setError('');
    onClose();
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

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
        className="w-full max-w-md rounded-2xl border border-white/50 bg-white/90 p-6 shadow-lift backdrop-blur dark:border-white/10 dark:bg-slate-900/90"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Add a new habit
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Keep it focused and measurable for daily success.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-transparent p-2 text-slate-400 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-600 dark:hover:border-white/10 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Habit name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Hydrate, deep work, journaling..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800 shadow-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
              maxLength={40}
            />
          </label>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Daily goal
            <input
              type="number"
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              min={1}
              max={99}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800 shadow-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>

          {error ? <p className="text-sm text-rose-500">{error}</p> : null}

          <div className="mt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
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
