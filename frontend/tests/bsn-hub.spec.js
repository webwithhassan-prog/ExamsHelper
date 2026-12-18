import { test, expect } from '@playwright/test';

const inventory = {
  curriculum_label: 'UHS COMPASS 2025 — confirm your college/batch',
  policy: { summary: 'UHS announces MCQ-only written examinations from 2026.', source_url: 'https://www.uhs.edu.pk/downloads/UHSNewsletter%2CNovember2025.pdf#page=10' },
  practice_scope: 'Original revision questions; not full syllabus coverage.',
  courses: [
    { id: 10, name: 'Basic Anatomy', semester: 1, available_unique_mcqs: 8, published_lessons: 3, first_unit_id: 100, difficulty: {Easy:3, Medium:4, Hard:1}},
    { id: 11, name: 'Nursing Physiology', semester: 2, available_unique_mcqs: 0, published_lessons: 2, first_unit_id: 101, difficulty: {Easy:0, Medium:0, Hard:0}},
  ],
};

test('BSN hub filters semesters and links practice without claiming an official mock', async ({page}) => {
  await page.addInitScript(()=>localStorage.setItem('prepvault_token','fixture'));
  await page.route(url=>url.pathname.startsWith('/api/'), route=>route.fulfill({json:
    new URL(route.request().url()).pathname === '/api/auth/me' ? {id:1,role:'student',full_name:'Learner',track:'BSN'} :
    new URL(route.request().url()).pathname === '/api/mcq/bsn-preparation' ? inventory : []}));
  await page.goto('/bsn-mcqs');
  await expect(page.getByRole('heading',{name:'BSN MCQ preparation'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Timed practice'})).toHaveAttribute('href','/simulator?subjectId=10&mode=exam&practiceContext=bsn');
  await expect(page.getByText(/not an official-pattern mock/)).toBeVisible();
  await page.getByLabel('Semester',{exact:true}).selectOption('2');
  await expect(page.getByRole('link',{name:'Timed practice'})).toHaveCount(0);
  await expect(page.getByText(/No questions available with your current access/)).toBeVisible();
  await page.getByLabel('Find a subject').fill('Missing');
  await expect(page.getByText(/No subjects match/)).toBeVisible();
  await page.getByLabel('Find a subject').fill('');
  await page.getByLabel('Semester',{exact:true}).selectOption('1');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width+1);
  await page.screenshot({path:`test-results/bsn-hub-${test.info().project.name}.png`,fullPage:true});
});
