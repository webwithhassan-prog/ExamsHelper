import { test, expect } from '@playwright/test';

const base = { program: 'BSN', track_id: 6, level_label: 'Semester', levels: 8, confirmed: true };
const choices = [
  { ...base, id: 'bsn-uhs-semester', label: 'UHS semester system — session 2024-25 or later', curriculum_id: 'UHS_BSN_COMPASS_2025', status: 'available', note: 'Matches the UHS date sheet.', source_url: 'https://example.org/sem' },
  { ...base, id: 'bsn-uhs-annual', label: 'UHS annual system — 1st, 2nd, 3rd or Final Prof', curriculum_id: null, status: 'not_covered', note: 'The older annual syllabus is not here.', source_url: null },
  { ...base, id: 'cs-fast', program: 'CS', track_id: 7, label: 'FAST-NUCES', curriculum_id: 'FAST_BSCS_TENTATIVE_2026_11', status: 'available', note: 'Tentative plan.', source_url: null },
];
const subjects = [1, 3].map(n => ({ id: n, code: `N-${n}`, name: `Course ${n}`, level_number: n, credit_hours: 3, mcq_count: 4, units: [] }));

async function mockApi(page, requested = []) {
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'syllabus-fixture'));
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ json: { id: 1, full_name: 'Batch Tester', role: 'student', track: 'BSN' } });
    if (url.pathname === '/api/catalog/syllabus-choices') return route.fulfill({ json: choices });
    if (url.pathname === '/api/catalog/subjects') { requested.push(url.searchParams.get('university_preset')); return route.fulfill({ json: subjects }); }
    if (url.pathname === '/api/catalog/university-presets') return route.fulfill({ json: { BSN: [{ id: 'UHS_BSN_COMPASS_2025', name: 'UHS COMPASS 2025', badge: '2025' }], BSCS: [] } });
    return route.fulfill({ json: [] });
  });
}

test('a student saves a batch and the course pages open on that semester', async ({ page }) => {
  const requested = [];
  await mockApi(page, requested);
  await page.goto('/dashboard');
  await page.getByRole('link', { name: 'Choose your batch' }).click();
  await expect(page.getByText('0 XP')).toBeVisible();
  await page.getByRole('button', { name: /BS Nursing Generic/ }).click();
  await expect(page.getByRole('button', { name: 'Save my batch' })).toBeDisabled();
  await page.getByRole('radio', { name: /UHS semester system/ }).check();
  await page.getByRole('button', { name: 'Semester 3', exact: true }).click();
  await page.getByRole('button', { name: 'Save my batch' }).click();
  await expect(page.getByText('Your batch is saved.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
  await page.screenshot({ path: `test-results/syllabus-${test.info().project.name}.png`, fullPage: true });

  for (const path of ['/dashboard', '/explore']) {
    await page.goto(path);
    await expect(page.getByText('Course 3').first()).toBeVisible();
    await expect(page.getByText('Course 1', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /your batch|my batch/ })).toHaveCount(0);
  }
  // The paper generator lists every subject without a syllabus filter; the course pages must send only the student's.
  expect(new Set(requested.filter(Boolean))).toEqual(new Set(['UHS_BSN_COMPASS_2025']));
});

test('a batch whose syllabus is missing is told so on every course page', async ({ page }) => {
  await mockApi(page);
  await page.addInitScript(() => localStorage.setItem('prepvault_syllabus_choice', 'bsn-uhs-annual'));
  for (const path of ['/dashboard', '/explore']) {
    await page.goto(path);
    await expect(page.getByRole('note').filter({ hasText: 'Your syllabus is not on PrepVault yet' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Change my batch' })).toHaveAttribute('href', '/profile');
  }
});

test('an old saved scheme that the site no longer offers does not break the dashboard', async ({ page }) => {
  const requested = [];
  await mockApi(page, requested);
  await page.addInitScript(() => localStorage.setItem('prepvault_university_preset', 'DOW_KMU_CLINICAL'));
  await page.goto('/dashboard');
  await expect(page.getByText('Course 1').first()).toBeVisible();
  expect(requested).not.toContain('DOW_KMU_CLINICAL');
});
