import { test, expect } from '@playwright/test';
import { Buffer } from 'node:buffer';
test('progress report has no invented certificate and backup excludes login data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('prepvault_token', 'isolated-report-fixture');
    localStorage.setItem('prepvault_sticky_notes_12', '["local note"]');
  });
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const path = new URL(route.request().url()).pathname;
    const body = path === '/api/auth/me' ? { id: 1, full_name: 'Test Student', role: 'student', track: 'BSCS' } : path === '/api/learning/progress-report' ? {
      student_name: 'Test Student', generated_at: '2026-11-16T05:00:00Z', lessons_marked_complete: 0,
      questions_practised: 0, questions_last_correct: 0, certificate_issued: false, notice: 'Personal study activity only. Not a certificate.'
    } : [];
    return route.fulfill({ json: body });
  });
  await page.goto('/learning-plan');
  await page.getByRole('button', { name: 'Study report & notes backup', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Study report & notes backup' });
  await expect(dialog.getByText('Published lessons marked complete: 0')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Print Certificate', exact: true })).toHaveCount(0);
  await expect(dialog).not.toContainText('Gold Medalist');
  await dialog.getByRole('button', { name: 'Local notes backup' }).click();
  const downloadPromise = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Export local notes' }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const data = JSON.parse(Buffer.concat(chunks).toString());
  expect(data.vaultData).toEqual({ prepvault_sticky_notes_12: '["local note"]' });
  await dialog.locator('input[type=file]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: '2.0', user_id: 1, vaultData: { prepvault_token: 'injected' } })) });
  await expect(dialog.getByRole('alert')).toContainText('unsupported records');
  expect(await page.evaluate(() => localStorage.getItem('prepvault_token'))).toBe('isolated-report-fixture');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
