import { test, expect } from '@playwright/test';
test('quick actions open grounded tutoring with visible fallback and sources', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'isolated-tutor-fixture'));
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const path = new URL(route.request().url()).pathname;
    let body = [];
    if (path === '/api/auth/me') body = { id: 1, full_name: 'Test', role: 'student', track: 'BSCS' };
    if (path === '/api/ai/status') body = { generation_configured: false };
    if (path === '/api/catalog/search') body = [{ id: 3, type: 'unit', title: 'Vector lesson', subtitle: 'Physics', url: '/study/2/unit/3' }];
    if (path === '/api/ai/explain') {
      const payload = route.request().postDataJSON();
      expect(payload.unit_id).toBe(3); expect(payload.mode).toBe('quiz');
      body = { explanation_markdown: 'Find the dot product in the lesson exercise.', generated: false,
        source: 'Lesson reference — not generated AI', sources: [{ title: 'Vector lesson source', url: '/study/2/unit/3' }] };
    }
    return route.fulfill({ json: body });
  });
  await page.goto('/learning-plan');
  await page.getByRole('navigation', { name: 'Student quick actions' }).getByRole('link', { name: 'Ask study assistant' }).click();
  const tutor = page.getByRole('region', { name: 'Lesson study assistant' });
  await expect(tutor.getByRole('status')).toContainText('Reference mode');
  await tutor.getByLabel('Find your lesson').fill('vectors');
  await tutor.getByRole('button', { name: /Vector lesson Physics/ }).click();
  await tutor.getByRole('button', { name: 'Quiz me', exact: true }).click();
  await tutor.getByRole('button', { name: 'Ask study assistant', exact: true }).click({ timeout: 5000 });
  await expect(tutor.getByText('Find the dot product in the lesson exercise.')).toBeVisible();
  await expect(tutor.getByRole('link', { name: 'Vector lesson source' })).toHaveAttribute('href', '/study/2/unit/3');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
});
