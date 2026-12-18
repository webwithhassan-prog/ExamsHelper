import { test, expect } from '@playwright/test';

test('plan, diagnostic feedback and narrow layout work with isolated API fixtures', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  let plans = [];
  let submitted = false;
  const question = { id: 10, stem: 'A cyclist travels at 6 m/s for 5 s. Find displacement.', option_a: '30 m', option_b: '11 m', option_c: '1.2 m', option_d: '0 m' };
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'isolated-ui-fixture'));
  // Every API request is intercepted: this test never creates student records or scores.
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const path = new URL(route.request().url()).pathname;
    let body = {};
    if (path === '/api/auth/me') body = { id: 1, full_name: 'UI Test Student', role: 'student', track: 'BSCS', semester: 1 };
    else if (path.endsWith('/coverage')) body = { subject_id: 1, subject_name: 'Physics practice', selection_required: false };
    else if (path === '/api/mcq/attempts/fixture-attempt') body = { completed: false, attempt_id: 'fixture-attempt', has_negative_marking: false, questions: [question] };
    else if (path === '/api/learning/daily-plan') body = { budget_minutes: 60, allocated_minutes: 20, expired_plans: 0,
      tasks: [{ kind: 'lesson', subject_id: 1, subject_name: 'Physics practice', unit_id: 2, title: 'Today: motion', minutes: 20 }], note: 'Time estimates only.' };
    else if (path === '/api/learning/plans') {
      if (route.request().method() === 'PUT') {
        const data = route.request().postDataJSON();
        plans = [{ ...data, subject_name: 'Physics practice', remaining_lessons: 2, due_questions: 0,
          available_lessons: 3, completed_lessons: 1, locked_lessons: 2, today_lessons: 2, exam_passed: false,
          weak_questions: submitted ? 1 : 0, overflow_lessons: 0,
          schedule: [{ unit_id: 2, title: 'Motion graphs and constant acceleration', date: data.exam_date, fits_before_exam: true }],
          note: 'Budget: 20 minutes per lesson. Missing syllabus topics are not included.' }];
        body = plans[0];
      } else body = plans.map(p => ({ ...p, weak_questions: submitted ? 1 : 0 }));
    } else if (path === '/api/learning/practice') body = { attempt_id: 'fixture-attempt', questions: [route.request().postDataJSON().mode === 'followup' ? { ...question, id: 11, stem: 'Different motion question' } : question], message: 'Original practice sample; not an exam prediction.' };
    else if (path === '/api/mcq/submit-simulator') {
      const payload = route.request().postDataJSON();
      expect(payload.attempt_id).toBe('fixture-attempt');
      expect(payload.answers).toEqual([{ mcq_id: 10, selected_option: 'B' }]);
      submitted = true;
      body = { correct_count: 0, total_questions: 1, results: [{ ...question, mcq_id: 10, subject_id: 1, unit_id: 2, selected_option: 'B', correct_option: 'A', is_correct: false, explanation: 'Distance = 6 × 5 = 30 m. Adding speed and time mixes units.' }] };
    }
    await route.fulfill({ json: body });
  });
  await page.goto('/learning-plan?subject=1');
  await expect(page.getByRole('heading', { name: 'My study plan', exact: true })).toBeVisible();
  await page.getByLabel('Exam date', { exact: true }).fill('2027-01-15');
  await page.getByLabel('Lesson time per day (minutes)').fill('40');
  await page.getByRole('button', { name: 'Save plan', exact: true }).click();
  await expect(page.getByText('Study plan saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Build today’s plan' }).click();
  await expect(page.getByText('20 of 60 minutes allocated.')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1');
  await expect(page.getByRole('link', { name: 'Continue studying', exact: true })).toHaveAttribute('href', '/study/1/unit/2');
  await expect(page.getByText('Today’s lesson target: 2.', { exact: false })).toBeVisible();
  await expect(page.getByText('2 published lessons are outside your current access', { exact: false })).toBeVisible();
  await page.getByText('Lesson schedule', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Motion graphs and constant acceleration' })).toHaveAttribute('href', '/study/1/unit/2');
  await page.getByRole('button', { name: 'Diagnostic', exact: true }).click();
  await page.getByRole('radio', { name: 'B. 11 m', exact: true }).check();
  // The draft is written by an effect after the click; reload only once it is stored.
  await expect.poll(() => page.evaluate(() => Object.keys(sessionStorage)
    .some(k => k.startsWith('pv_practice_draft_') && sessionStorage.getItem(k).includes('"B"')))).toBe(true);
  await page.reload();
  await expect(page.getByRole('radio', { name: 'B. 11 m', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Submit practice', exact: true }).click();
  await expect(page.getByRole('heading', { name: '0/1 correct on this sample' })).toBeVisible();
  await expect(page.getByText('Distance = 6 × 5 = 30 m. Adding speed and time mixes units.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Weak questions', exact: true })).toBeEnabled();
  await expect(page.getByRole('link', { name: 'Study this explanation' })).toHaveAttribute('href', '/study/1/unit/2');
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBeLessThanOrEqual(page.viewportSize().width + 1);
  if (page.viewportSize().width < 768) {
    const items = page.getByRole('navigation', { name: 'Mobile navigation' }).locator('a,button');
    for (const item of await items.all()) {
      const box = await item.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
    }
  }
  expect(errors).toEqual([]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath('learning-plan.png'), fullPage: true });
  await page.getByRole('button', { name: 'Try a different question' }).click();
  await expect(page.getByText('1. Different motion question')).toBeVisible();
});

test('failed plan load is actionable and does not crash', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prepvault_token', 'isolated-ui-fixture'));
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/me') return route.fulfill({ json: { id: 1, full_name: 'UI Test', role: 'student', track: 'BSCS' } });
    if (path === '/api/learning/plans') return route.fulfill({ status: 503, json: { detail: 'Study service temporarily unavailable.' } });
    return route.fulfill({ json: {} });
  });
  await page.goto('/learning-plan');
  await expect(page.getByRole('alert')).toContainText('Study service temporarily unavailable.');
  await expect(page.getByRole('link', { name: /Choose a course in Explore/ })).toBeVisible();
});
