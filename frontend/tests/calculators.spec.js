import { test, expect } from '@playwright/test';

test('guided calculators validate inputs, explain results and support keyboard dismissal', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'isolated-calculator-fixture'));
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({ json: path === '/api/auth/me' ? { id: 1, full_name: 'Test', role: 'student', track: 'BSCS' } : [] });
  });
  await page.goto('/learning-plan');
  await page.getByRole('button', { name: 'Pocket Solvers', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Study calculators' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('Enter total marks');
  await dialog.getByRole('button', { name: 'Use example', exact: true }).click();
  await dialog.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('80%');
  await dialog.getByLabel('Obtained marks', { exact: true }).fill('100');
  await expect(dialog.getByRole('status')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('between 0 and 90');
  await dialog.getByLabel('What do you want to calculate?').selectOption('iv');
  await dialog.getByRole('button', { name: 'Use example', exact: true }).click();
  await dialog.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('125 mL/hour');
  await dialog.getByLabel('Duration unit').selectOption('minutes');
  await dialog.getByLabel('Duration', { exact: true }).fill('240');
  await dialog.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('42 drops/min');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Pocket Solvers', exact: true })).toBeFocused();
});
