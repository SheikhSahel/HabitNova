import { BarChart3, LayoutDashboard, Medal, Moon, Sun } from 'lucide-react';
import type { FC } from 'react';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'achievements', label: 'Achievements', icon: Medal },
];

interface SidebarProps {
  active: string;
  onNavigate: (id: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const Sidebar: FC<SidebarProps> = ({ active, onNavigate, isDark, onToggleTheme }) => {
  return (
    <aside className="flex h-full w-full flex-col gap-6 rounded-2xl border border-white/40 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Smart Habit Tracker
        </p>
        <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">Productivity OS</p>
      </div>

      <nav className="flex flex-col gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl border border-white/50 bg-white/60 p-4 text-xs text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        <p className="font-semibold text-slate-700 dark:text-slate-100">Theme</p>
        <button
          type="button"
          onClick={onToggleTheme}
          className="mt-3 flex w-full items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 dark:bg-white dark:text-slate-900"
        >
          <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
          {isDark ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
