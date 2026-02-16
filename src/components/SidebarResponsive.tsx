import { BarChart3, CalendarRange, LayoutDashboard, Medal, Menu, Moon, Sparkles, Sun, Trophy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import AuthStatus from './AuthStatus';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { id: 'achievements', label: 'Achievements', icon: Medal, path: '/achievements' },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, path: '/leaderboard' },
  { id: 'challenges', label: 'Challenges', icon: Sparkles, path: '/challenges' },
  { id: 'results', label: 'Results', icon: CalendarRange, path: '/results' },
  { id: 'walkthrough', label: 'Walkthrough', icon: Sparkles, path: '/walkthrough' },
  { id: 'integrations', label: 'Integrations', icon: CalendarRange, path: '/integrations' },
];

interface SidebarProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

/**
 * Responsive Sidebar with mobile hamburger menu and full WCAG accessibility
 */
const SidebarResponsive = ({ isDark, onToggleTheme }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setIsOpen(false);
  };

  // Desktop sidebar
  if (!isMobile) {
    return (
      <aside
        className="flex h-full w-full flex-col gap-6 rounded-2xl border border-white/40 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
        role="navigation"
        aria-label="Main navigation"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
            Smart Habit Tracker
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
            Productivity OS
          </p>
        </div>

        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-400 dark:focus:ring-brand-300 ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white'
                  }`
                }
                aria-current={({ isActive }) => (isActive ? 'page' : undefined)}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <AuthStatus />
          <div className="rounded-xl border border-white/50 bg-white/60 p-4 text-xs text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <p className="font-semibold text-slate-700 dark:text-slate-100">Theme</p>
            <button
              onClick={onToggleTheme}
              className="mt-3 flex w-full items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:bg-white dark:text-slate-900 dark:focus:ring-slate-300"
              type="button"
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            >
              <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
              {isDark ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </aside>
    );
  }

  // Mobile menu
  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-6 top-6 z-40 rounded-lg bg-slate-900 p-2 text-white transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:bg-white dark:text-slate-900 dark:focus:ring-slate-300 lg:hidden"
        type="button"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur dark:bg-slate-900/70"
          onClick={() => setIsOpen(false)}
          role="presentation"
          onKeyDown={handleKeyDown}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-64 transform rounded-r-2xl border-r border-white/40 bg-white/70 p-5 shadow-soft backdrop-blur transition duration-300 dark:border-white/10 dark:bg-white/5 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="navigation"
        aria-label="Mobile navigation"
        onKeyDown={handleKeyDown}
      >
        <div className="mt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
            Smart Habit Tracker
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
            Productivity OS
          </p>
        </div>

        <nav className="mt-6 flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-400 dark:focus:ring-brand-300 ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white'
                  }`
                }
                aria-current={({ isActive }) => (isActive ? 'page' : undefined)}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-5 right-5 flex flex-col gap-3">
          <AuthStatus />
          <div className="rounded-xl border border-white/50 bg-white/60 p-4 text-xs text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          <p className="font-semibold text-slate-700 dark:text-slate-100">Theme</p>
          <button
            onClick={() => {
              onToggleTheme();
              setIsOpen(false);
            }}
            className="mt-3 flex w-full items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:bg-white dark:text-slate-900 dark:focus:ring-slate-300"
            type="button"
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
            {isDark ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
          </button>
        </div>
        </div>
      </aside>
    </>
  );
};

export default SidebarResponsive;
