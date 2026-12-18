import { test, expect } from '@playwright/test';

const unit = {
  id: 5, subject_id: 2, subject_code: 'NUR-101', subject_name: 'Fundamentals of Nursing', unit_number: 3,
  title: 'Vital Signs Assessment', estimated_read_time: '6 min read', is_free_preview: true,
  is_bookmarked: false, is_completed: false, is_high_yield: true, reference_textbook: 'Fixture textbook',
  executive_summary: 'Measure temperature, pulse, respiration and blood pressure accurately.',
  notes_markdown: '## Pulse\n\nCount the radial pulse for 60 seconds.\n\n### Rhythm\n\nNote regularity.\n\n## Blood pressure\n\nUse the correct cuff size.',
  past_papers_markdown: '## Practice question\n\nExplain why cuff size matters.',
  cheat_sheet_markdown: '- Adult pulse 60–100/min',
  flashcards: [{ q: 'Normal adult pulse?', a: '60–100 beats per minute' }],
};

test('reader renders notes, contents and every tab without runtime errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'isolated-reader-fixture'));
  await page.route((url) => url.pathname.startsWith('/api/'), (route) => {
    const path = new URL(route.request().url()).pathname;
    let body = [];
    if (path === '/api/auth/me') body = { id: 1, full_name: 'Test', role: 'student', track: 'BSN' };
    if (path === '/api/study/units/5') body = unit;
    return route.fulfill({ json: body });
  });

  await page.goto('/study/2/unit/5');
  await expect(page.getByRole('heading', { name: 'Vital Signs Assessment' }).first()).toBeVisible();
  await expect(page.getByText('Count the radial pulse for 60 seconds.').filter({ visible: true }).first()).toBeVisible();

  if ((page.viewportSize()?.width || 0) >= 1024) {
    await expect(page.getByText('On This Page').filter({ visible: true }).first()).toBeVisible();
    await page.getByRole('button', { name: /Past Papers & Viva/ }).first().click();
    await expect(page.getByText('Explain why cuff size matters.').filter({ visible: true }).first()).toBeVisible();
    await page.getByRole('button', { name: /Interactive Lab & Quiz/ }).first().click();
    await expect(page.getByText('Normal adult pulse?').filter({ visible: true }).first()).toBeVisible();
    await page.getByRole('button', { name: /Study Notes/ }).first().click();
    await expect(page.getByText('Use the correct cuff size.').filter({ visible: true }).first()).toBeVisible();
  }

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
  expect(errors).toEqual([]);
});
