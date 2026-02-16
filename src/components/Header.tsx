import type { FC } from 'react';
import { Plus } from 'lucide-react';

interface HeaderProps {
  onAdd: () => void;
}

const Header: FC<HeaderProps> = ({ onAdd }) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-500">
          Dashboard
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900 dark:text-white">
          Smart Habit Tracker
        </h1>
        <p className="mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-300">
          Build rituals that stick with daily momentum, streak badges, and a clean progress view.
        </p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-700"
      >
        <Plus size={16} />
        Add Habit
      </button>
    </header>
  );
};

export default Header;
