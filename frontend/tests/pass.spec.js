import { test, expect } from '@playwright/test';

const units = [1, 2, 3, 4].map(n => ({ id: n, subject_id: 1, unit_number: n, title: `Lesson ${n}`, is_free_preview: n <= 3 }));
const subject = { id: 1, code: 'N-1', name: 'Fundamentals', level_number: 1, credit_hours: 3, mcq_count: 4, units };
const paper = [1, 2].map(n => ({ id: n, stem: `Question number ${n}?`, option_a: 'One', option_b: 'Two', option_c: 'Three', option_d: 'Four', correct_option: 'B' }));

async function mockApi(page, hasPass, calls = []) {
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'pass-fixture'));
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') return route.fulfill({ json: { id: 1, full_name: 'Pass Tester', role: 'student', track: 'BSN' } });
    if (url.pathname === '/api/catalog/subjects') return route.fulfill({ json: [subject] });
    if (url.pathname === '/api/mcq/practice-paper') { calls.push(url.search); return hasPass ? route.fulfill({ json: paper }) : route.fulfill({ status: 403, json: { detail: 'pass' } }); }
    if (url.pathname === '/api/mcq/challenge-room/create') return route.fulfill({ status: 403, json: { detail: 'pass' } });
    if (url.pathname === '/api/catalog/university-presets') return route.fulfill({ json: { BSN: [], BSCS: [] } });
    return route.fulfill({ json: [] });
  });
}
const fits = async page => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);

test('course cards show which units are free and which need a pass', async ({ page }) => {
  await mockApi(page, false);
  await page.goto('/explore');
  await page.getByText('See all units').click();
  const card = await page.getByRole('link', { name: 'MCQs', exact: true }).last().evaluate(el => el.getBoundingClientRect().right <= el.parentElement.getBoundingClientRect().right + 1);
  expect(card).toBe(true);
  await expect(page.getByRole('link', { name: '3. Lesson 3 Free' })).toBeVisible();
  await expect(page.getByRole('link', { name: '4. Lesson 4 Pass' })).toBeVisible();
  await fits(page);
  await page.screenshot({ path: `test-results/pass-units-${test.info().project.name}.png` });
});

test('without a pass, printable papers and class rooms explain what is needed', async ({ page }) => {
  await mockApi(page, false);
  await page.goto('/simulator?subjectId=1');
  await page.getByTitle('Make a printable practice paper').click();
  await page.getByRole('button', { name: 'Make paper' }).click();
  await expect(page.getByText('Printable practice papers need a pass.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'See plans' })).toBeVisible();
  await fits(page);
  await page.screenshot({ path: `test-results/pass-paper-${test.info().project.name}.png` });
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByTitle(/Create Class Challenge Room/).click();
  await page.getByRole('button', { name: /Create|Generate|Launch/ }).last().click();
  await expect(page.getByText('Creating a class room needs a pass.')).toBeVisible();
});

test('with a pass, a paper covers the chosen units and hides answers until asked', async ({ page }) => {
  const calls = [];
  await mockApi(page, true, calls);
  await page.goto('/simulator?subjectId=1');
  await page.getByTitle('Make a printable practice paper').click();
  await page.getByLabel('2. Lesson 2').check();
  await page.getByLabel('4. Lesson 4').check();
  await page.getByRole('button', { name: 'Make paper' }).click();
  await expect(page.getByText('Not an official university paper.')).toBeVisible();
  expect(calls[0]).toContain('unit_ids=2&unit_ids=4');
  await expect(page.getByText('Answer: B')).toHaveCount(0);
  await page.getByLabel('Show answers').check();
  await expect(page.getByText('Answer: B')).toHaveCount(2);
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByText('Question number 2?')).toBeVisible();
  await expect(page.getByText('Not an official university paper.')).toBeVisible();
  await expect(page.locator('#root')).toBeHidden();
  await page.screenshot({ path: `test-results/pass-print-${test.info().project.name}.png` });
});
