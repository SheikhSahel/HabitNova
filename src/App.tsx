import { AnimatePresence, motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AchievementToast from './components/AchievementToast';
import ErrorBoundary from './components/ErrorBoundary';
import RouteErrorState from './components/RouteErrorState';
import SidebarResponsive from './components/SidebarResponsive';
import { useHabits } from './hooks/useHabits';
import Achievements from './pages/Achievements';
import Analytics from './pages/Analytics';
import ChallengesPage from './pages/Challenges';
import Dashboard from './pages/Dashboard';
import Integrations from './pages/Integrations';
import LeaderboardPage from './pages/Leaderboard';
import Results from './pages/Results';
import Walkthrough from './pages/Walkthrough';
import type { HabitsContextValue } from './types';

const pageVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  exit: { opacity: 0, y: 12, transition: { duration: 0.2 } },
};

const App = (): React.ReactElement => {
  const habitsData: HabitsContextValue = useHabits();
  const location = useLocation();
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('smart-habit-theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('smart-habit-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const pageLabel = useMemo(() => {
    const path = location.pathname;
    if (path.startsWith('/analytics')) return 'Analytics';
    if (path.startsWith('/achievements')) return 'Achievements';
    if (path.startsWith('/leaderboard')) return 'Leaderboard';
    if (path.startsWith('/challenges')) return 'Challenges';
    if (path.startsWith('/integrations')) return 'Integrations';
    if (path.startsWith('/results')) return 'Results';
    if (path.startsWith('/walkthrough')) return 'Walkthrough';
    return 'Dashboard';
  }, [location.pathname]);

  const handleToggleTheme = (): void => {
    setIsDark((prev) => !prev);
  };

  const wrapRoute = (element: React.ReactElement, label: string) => (
    <ErrorBoundary
      fallback={
        <RouteErrorState
          title={`${label} hit a snag`}
          description="We could not load this view. Try again or return to the dashboard."
          onRetry={() => window.location.reload()}
          onGoHome={() => window.location.assign('/')}
        />
      }
    >
      {element}
    </ErrorBoundary>
  );

  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-8">
      {/* Animated gradient background shapes - decorative only */}
      <div
        className="pointer-events-none absolute -left-40 top-10 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 top-40 h-80 w-80 rounded-full bg-violet-300/30 blur-3xl"
        aria-hidden="true"
      />

      {/* Main content grid */}
      <div className="relative mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[260px_1fr]">
        {/* Responsive sidebar (mobile hamburger + desktop sidebar) */}
        <SidebarResponsive isDark={isDark} onToggleTheme={handleToggleTheme} />

        {/* Main content area with page transitions */}
        <main
          className="rounded-2xl border border-white/40 bg-white/70 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          role="region"
          aria-label={`${pageLabel} view`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <Routes location={location}>
                <Route path="/" element={wrapRoute(<Dashboard habitsData={habitsData} />, 'Dashboard')} />
                <Route path="/dashboard" element={wrapRoute(<Dashboard habitsData={habitsData} />, 'Dashboard')} />
                <Route path="/analytics" element={wrapRoute(<Analytics habits={habitsData.habits} />, 'Analytics')} />
                <Route
                  path="/achievements"
                  element={
                    wrapRoute(
                      <Achievements
                        levelData={habitsData.levelData}
                        totalHabits={habitsData.summary.total}
                      />,
                      'Achievements',
                    )
                  }
                />
                <Route
                  path="/leaderboard"
                  element={
                    wrapRoute(
                      <LeaderboardPage habits={habitsData.habits} levelData={habitsData.levelData} />,
                      'Leaderboard',
                    )
                  }
                />
                <Route
                  path="/challenges"
                  element={wrapRoute(<ChallengesPage habits={habitsData.habits} />, 'Challenges')}
                />
                <Route
                  path="/integrations"
                  element={wrapRoute(<Integrations habitsData={habitsData} />, 'Integrations')}
                />
                <Route
                  path="/results"
                  element={wrapRoute(<Results habitsData={habitsData} />, 'Results')}
                />
                <Route
                  path="/walkthrough"
                  element={wrapRoute(<Walkthrough habitsData={habitsData} />, 'Walkthrough')}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Level up achievement notification toast - with role status for announcements */}
      <AchievementToast
        title="Level Up!"
        subtitle={`You reached Level ${habitsData.levelUpEvent?.level || 1}. Keep the streak alive.`}
        isVisible={Boolean(habitsData.levelUpEvent)}
        onClose={habitsData.clearLevelUpEvent}
      />
    </div>
  );
};

export default App;
