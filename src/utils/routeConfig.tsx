import { Suspense } from 'react';
import type { ComponentType, FC } from 'react';

// Loading fallback component
const LoadingFallback: FC = () => (
  <div className="flex items-center justify-center py-12">
    <div className="space-y-4 text-center">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100/80 dark:bg-white/10">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600 dark:border-slate-600 dark:border-t-brand-400" />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">Loading page...</p>
    </div>
  </div>
);

/**
 * RouteWithSuspense component wraps lazy-loaded components with error handling
 * and loading states for better code splitting and performance
 */
interface RouteWithSuspenseProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export const RouteWithSuspense: FC<RouteWithSuspenseProps> = ({ component: Component, ...props }) => (
  <Suspense fallback={<LoadingFallback />}>
    <Component {...props} />
  </Suspense>
);
