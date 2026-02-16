import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('loads dashboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Smart Habit Tracker' })).toBeVisible();
});

test('@a11y homepage has no serious violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  const seriousViolations = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact || ''));
  expect(seriousViolations).toEqual([]);
});
