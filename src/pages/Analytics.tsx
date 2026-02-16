import { Suspense, lazy, useMemo } from 'react';
import type { FC } from 'react';
import InsightCard from '../components/analytics/InsightCard';
import ProductivityScore from '../components/stats/ProductivityScore';
import SmartSuggestions from '../components/stats/SmartSuggestions';
import {
  buildHeatmapData,
  buildMonthlySeries,
  buildTrendComparison,
  buildWeeklyAnalytics,
} from '../utils/analyticsEngine';
import type { Habit, AnalyticsData, TrendData, HeatmapDay } from '../types';

interface AnalyticsProps {
  habits: Habit[];
}

interface MonthlySeries {
  date: string;
  count: number;
}

const WeeklyBarChart = lazy(() => import('../components/analytics/WeeklyBarChart'));
const ProductivityLineChart = lazy(() => import('../components/analytics/ProductivityLineChart'));
const CompletionHeatmap = lazy(() => import('../components/analytics/CompletionHeatmap'));

const ChartSkeleton = () => (
  <div className="h-72 animate-pulse rounded-2xl border border-white/40 bg-white/60 shadow-soft dark:border-white/10 dark:bg-white/5" />
);

const Analytics: FC<AnalyticsProps> = ({ habits }) => {
  const analytics = useMemo<AnalyticsData>(() => buildWeeklyAnalytics(habits), [habits]);
  const monthlySeries = useMemo<MonthlySeries[]>(() => buildMonthlySeries(habits), [habits]);
  const heatmapData = useMemo<HeatmapDay[]>(() => buildHeatmapData(habits), [habits]);
  const trend = useMemo<TrendData>(() => buildTrendComparison(habits), [habits]);

  const isEmpty = habits.length === 0;

  return (
    <div className="flex w-full flex-col gap-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300">
          Analytics
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
          Performance insights
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
          Explore your streaks, patterns, and momentum across the last month.
        </p>
      </div>

      {isEmpty ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl border border-white/40 bg-white/60 shadow-soft dark:border-white/10 dark:bg-white/5"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Suspense fallback={<ChartSkeleton />}>
            <WeeklyBarChart data={analytics.weeklySeries} />
          </Suspense>
          <Suspense fallback={<ChartSkeleton />}>
            <ProductivityLineChart data={monthlySeries} />
          </Suspense>
          <Suspense fallback={<ChartSkeleton />}>
            <CompletionHeatmap data={heatmapData} />
          </Suspense>
          <ProductivityScore habits={habits} weeklyConsistency={analytics.weeklyConsistency} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <InsightCard title="Top Performer">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{analytics.mostCompletedHabit}</p>
          <p className="text-xs text-slate-400 dark:text-slate-300">Most completed habit</p>
        </InsightCard>
        <InsightCard title="Weakest Habit">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{analytics.weakestHabit}</p>
          <p className="text-xs text-slate-400 dark:text-slate-300">Needs more consistency</p>
        </InsightCard>
        <InsightCard title="Weekly Consistency">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{analytics.weeklyConsistency}%</p>
          <p className="text-xs text-slate-400 dark:text-slate-300">Days completed in last 7</p>
        </InsightCard>
      </div>

      <SmartSuggestions analytics={analytics} habits={habits} trend={trend} />
    </div>
  );
};

export default Analytics;
