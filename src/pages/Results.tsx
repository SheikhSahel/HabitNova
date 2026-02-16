import { motion } from 'framer-motion';
import { Download, Sparkles, Trophy } from 'lucide-react';
import { useState, type FC } from 'react';
import type { HabitsContextValue } from '../types';
import { createBackup, downloadFile, exportAsCSV, exportAsJSON, exportDetailedHistory } from '../utils/dataExport';

interface ResultsProps {
  habitsData: HabitsContextValue;
}

const Results: FC<ResultsProps> = ({ habitsData }) => {
  const { habits, summary, levelData } = habitsData;
  const [backupMessage, setBackupMessage] = useState('');
  const syncStatus = habitsData.syncStatus || 'disabled';

  const totalCompletions = habits.reduce((sum, habit) => sum + habit.completedDates.length, 0);
  const completionRate = habits.length ? Math.round((summary.completedToday / habits.length) * 100) : 0;

  const handleExportJSON = () => {
    const content = exportAsJSON(habits, { xp: levelData.xp });
    downloadFile(content, 'habit-journal.json', 'application/json');
  };

  const handleExportCSV = () => {
    const content = exportAsCSV(habits);
    downloadFile(content, 'habit-summary.csv', 'text/csv');
  };

  const handleExportHistory = () => {
    const content = exportDetailedHistory(habits);
    downloadFile(content, 'habit-history.csv', 'text/csv');
  };

  const handleBackup = () => {
    const backup = createBackup(habits, { xp: levelData.xp });
    setBackupMessage(`Backup created at ${new Date(backup.timestamp).toLocaleTimeString()}`);
    setTimeout(() => setBackupMessage(''), 3000);
  };

  return (
    <div className="flex w-full flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Results
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Measurable outcomes
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
          Track your impact, export your journal, and share your progress.
        </p>
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-300">
          Sync status: {syncStatus}
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
            Total Completions
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{totalCompletions}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Across all habits and sessions.
          </p>
        </div>
        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
            Completion Rate Today
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{completionRate}%</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Completed {summary.completedToday} of {summary.total} habits.
          </p>
        </div>
        <div className="rounded-2xl border border-white/50 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
            Current Level
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">Level {levelData.level}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            {levelData.xp} XP total.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/50 bg-white/70 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Trophy size={18} />
            <p className="text-sm font-semibold">Shareable achievements</p>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Show off your streaks and progress with a public results snapshot.
          </p>
          <button
            type="button"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
          >
            <Sparkles size={16} />
            Generate results card
          </button>
        </div>

        <div className="rounded-2xl border border-white/50 bg-white/70 p-6 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Download size={18} />
            <p className="text-sm font-semibold">Export habit journal</p>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
            Download your habits as JSON, CSV summary, or full completion history.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJSON}
              className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportHistory}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Export History
            </button>
            <button
              type="button"
              onClick={handleBackup}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Create Backup
            </button>
          </div>
          {backupMessage && (
            <p className="mt-3 text-xs text-emerald-600 dark:text-emerald-300">{backupMessage}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Results;
