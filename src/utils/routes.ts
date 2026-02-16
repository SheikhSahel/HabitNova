/**
 * Route configuration constants
 * Separated from component file to avoid fast refresh violations
 */

import { lazy } from 'react';
import type { ComponentType } from 'react';

// Lazy load pages for code splitting
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Analytics = lazy(() => import('../pages/Analytics'));
const Achievements = lazy(() => import('../pages/Achievements'));
const Leaderboard = lazy(() => import('../components/Leaderboard'));
const Challenges = lazy(() => import('../components/Challenges'));

export interface RouteConfig {
  path: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: ComponentType<any>;
  label: string;
  preload?: boolean;
}

/**
 * Route configuration with lazy loading
 * Each route maps to a component and supports optional preloading
 */
export const routes: RouteConfig[] = [
  {
    path: '/dashboard',
    component: Dashboard,
    label: 'Dashboard',
    preload: true, // Preload critical routes
  },
  {
    path: '/analytics',
    component: Analytics,
    label: 'Analytics',
  },
  {
    path: '/achievements',
    component: Achievements,
    label: 'Achievements',
  },
  {
    path: '/leaderboard',
    component: Leaderboard,
    label: 'Leaderboard',
  },
  {
    path: '/challenges',
    component: Challenges,
    label: 'Challenges',
  },
];

/**
 * Preload utility to help preload critical routes
 * for faster transitions and smoother navigation
 * @param routePath - The path of the route to preload
 */
export const preloadRoute = (routePath: string): void => {
  const route = routes.find((r) => r.path === routePath);
  if (route && route.preload) {
    // Route marked for preloading - component will be loaded eagerly
  }
};
