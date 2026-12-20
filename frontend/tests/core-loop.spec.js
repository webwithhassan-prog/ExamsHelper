import { test, expect } from '@playwright/test';

// Every API request is mocked: these tests never touch a real account.
const subjects = [
  { id: 7, code: 'N-101', name: 'Fundamentals of Nursing', level_number: 1, credit_hours: 3, mcq_count: 0, units: [{ id: 70, unit_number: 1, title: 'Hand hygiene' }] },
  { id: 8, code: 'N-102', name: 'Anatomy', level_number: 1, credit_hours: 3, mcq_count: 12, units: [] },
];

async function mockApi(page, track = 'BSN') {
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'isolated-loop-fixture'));
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/me') return route.fulfill({ json: { id: 1, full_name: 'Loop Tester', role: 'student', track } });
    if (path === '/api/catalog/subjects') return route.fulfill({ json: subjects });
    if (path === '/api/gamification/profile') return route.fulfill({ json: { xp_points: 0, streak_days: 0 } });
    return route.fulfill({ json: [] });
  });
}

test('dashboard leads with the study loop and shows only real counts', async ({ page }) => {
  await mockApi(page);
  await page.goto('/dashboard');
  const loop = page.getByRole('navigation', { name: 'Your study loop' });
  await expect(loop.getByRole('link', { name: /BSN MCQ practice/ })).toHaveAttribute('href', '/bsn-mcqs');
  await expect(loop.getByRole('link', { name: /Review mistakes/ })).toHaveAttribute('href', '/simulator?mode=mistakes');
  await expect(loop.getByRole('link', { name: /Today's plan/ })).toHaveAttribute('href', '/learning-plan');
  // The greeting hero must be readable (it used a gradient class Tailwind 3 did not generate).
  const heroBg = await page.locator('section[aria-labelledby="dashboard-greeting"]').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(heroBg).toContain('linear-gradient');
  // MCQ counts come from the API; no invented fallback, no invented progress.
  await expect(page.getByText('0 MCQs', { exact: true })).toBeVisible();
  await expect(page.getByText('12 MCQs', { exact: true })).toBeVisible();
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0);
  // The dashboard does not repeat the quick-action bar it already contains.
  await expect(page.getByRole('navigation', { name: 'Student quick actions' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
});

test('inner pages keep a compact quick-action bar for the loop', async ({ page }) => {
  await mockApi(page);
  await page.goto('/learning-plan');
  const quick = page.getByRole('navigation', { name: 'Student quick actions' });
  await expect(quick.getByRole('link', { name: 'BSN MCQs' })).toHaveAttribute('href', '/bsn-mcqs');
  await expect(quick.getByRole('link', { name: 'Revise mistakes' })).toHaveAttribute('href', '/simulator?mode=mistakes');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
});

test('landing page states scope honestly and has no invented discounts', async ({ page }) => {
  await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ status: 401, json: {} }));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Learn each unit');
  await expect(page.getByRole('heading', { name: 'One loop, every study day' })).toBeVisible();
  await expect(page.getByText(/not past papers, and not an official UHS mock/)).toBeVisible();
  const body = await page.locator('body').innerText();
  expect(body).not.toMatch(/% OFF|MOST POPULAR|BEST VALUE|Official University Question Banks|Instant account verification/i);
  expect(await page.locator('.line-through').count()).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
});

test('trimmed features: no floating focus pill until opened, no boss battle, no XP leaderboard', async ({ page }) => {
  await mockApi(page);
  await page.goto('/learning-plan');
  await expect(page.getByRole('button', { name: /Focus & Chill/ })).toHaveCount(0);
  await expect(page.getByText(/\d+ XP/)).toHaveCount(0);
  if (page.viewportSize().width >= 640) {
    await page.getByRole('button', { name: 'Focus timer', exact: true }).click();
    await expect(page.getByText('Study Sprint & Chill')).toBeVisible();
    await page.getByRole('button', { name: 'Close focus timer' }).click();
    await expect(page.getByText('Study Sprint & Chill')).toHaveCount(0);
  }
  await page.goto('/boss-battle');
  await expect(page).toHaveURL(/\/dashboard$/);
});
