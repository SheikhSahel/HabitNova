import { AlertTriangle, RefreshCcw } from 'lucide-react';
import type { FC } from 'react';

interface RouteErrorStateProps {
  title: string;
  description: string;
  onRetry: () => void;
  onGoHome: () => void;
}

const RouteErrorState: FC<RouteErrorStateProps> = ({ title, description, onRetry, onGoHome }) => (
  <div
    className="mx-auto flex w-full max-w-4xl flex-col gap-6 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-left shadow-soft dark:border-amber-900/30 dark:bg-amber-900/10"
    role="alert"
    aria-live="assertive"
  >
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
        <AlertTriangle className="text-amber-600 dark:text-amber-300" size={24} />
      </div>
      <div>
        <h2 className="font-display text-lg font-semibold text-amber-900 dark:text-amber-100">{title}</h2>
        <p className="mt-2 text-sm text-amber-700 dark:text-amber-200">{description}</p>
      </div>
    </div>
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600"
      >
        <RefreshCcw size={16} />
        Try again
      </button>
      <button
        type="button"
        onClick={onGoHome}
        className="rounded-full border border-amber-200 px-4 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 dark:border-amber-900/30 dark:text-amber-200 dark:hover:bg-amber-900/20"
      >
        Back to dashboard
      </button>
    </div>
  </div>
);

export default RouteErrorState;
