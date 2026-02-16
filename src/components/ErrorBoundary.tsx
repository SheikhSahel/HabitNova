import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import * as Sentry from '@sentry/react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary - Catches errors in child components and displays fallback UI
 * WCAG compliant error handling with clear messaging
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    Sentry.captureException(error, { 
      extra: { componentStack: errorInfo.componentStack } 
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto flex w-full max-w-4xl flex-col gap-6 rounded-2xl border border-rose-200 bg-rose-50 p-8 dark:border-rose-900/30 dark:bg-rose-900/10"
          role="alert"
          aria-live="assertive"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30">
              <AlertCircle className="text-rose-600 dark:text-rose-400" size={24} />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-rose-900 dark:text-rose-100">
                Oops, something went wrong
              </h2>
              <p className="mt-2 text-sm text-rose-700 dark:text-rose-200">
                We encountered an unexpected error. Try refreshing the page or go back.
              </p>
              {import.meta.env.DEV && this.state.error && (
                <details className="mt-4 text-xs text-rose-600 dark:text-rose-300">
                  <summary className="cursor-pointer font-semibold">Error details</summary>
                  <pre className="mt-2 overflow-auto rounded bg-rose-100 p-2 dark:bg-rose-900/20">
                    {this.state.error.toString()}
                  </pre>
                </details>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={this.handleReset}
              className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600"
              type="button"
            >
              Try Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/30 dark:text-rose-300 dark:hover:bg-rose-900/10"
              type="button"
            >
              Refresh Page
            </button>
          </div>
        </motion.div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
