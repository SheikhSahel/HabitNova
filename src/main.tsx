import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import * as Sentry from '@sentry/react';
import './index.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}

const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
if (sentryDsn) {
  const release = import.meta.env.VITE_SENTRY_RELEASE || __APP_VERSION__;
  const environment = import.meta.env.VITE_SENTRY_ENV || import.meta.env.MODE;
  const tracesSampleRate = Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE || '0.1');

  Sentry.init({
    dsn: sentryDsn,
    release,
    environment,
    tracesSampleRate: Number.isNaN(tracesSampleRate) ? 0.1 : tracesSampleRate,
  });
}

if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
  const observer = new PerformanceObserver((list) => {
    list.getEntries().forEach((entry) => {
      if (sentryDsn) {
        Sentry.addBreadcrumb({
          category: 'performance',
          message: `${entry.name}: ${Math.round(entry.duration)}ms`,
          level: 'info',
        });
      }
    });
  });

  try {
    observer.observe({ type: 'largest-contentful-paint', buffered: true });
    observer.observe({ type: 'first-input', buffered: true });
    observer.observe({ type: 'layout-shift', buffered: true });
  } catch {
    // Ignore browsers that do not support these entry types.
  }
}

createRoot(rootElement).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
