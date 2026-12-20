import { test, expect } from '@playwright/test';
import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';
const bundlePath = path.resolve('../docs/content-intake/2026-11-25/review-bundle/bundle.json');
test('all Biology notes render equations, tables and diagrams without overflow', async ({ page }) => {
  test.setTimeout(180000);
  await page.addInitScript(() => localStorage.setItem('prepvault_token','preview-fixture'));
  await page.route(url=>url.pathname.startsWith('/api/'),route=>route.fulfill({json:new URL(route.request().url()).pathname==='/api/auth/me'?{id:1,full_name:'Review',role:'admin',track:'MDCAT'}:[]}));
  await page.goto('/admin/study-pack-preview');
  await page.getByLabel('Review bundle').setInputFiles(bundlePath);
  await page.getByLabel('Search lesson content').fill('L015');
  await page.getByRole('button',{name:/L015 —/}).click();
  await expect(page.getByLabel('Lesson',{exact:true})).toHaveValue('14');
  await page.getByRole('button',{name:'Next lesson',exact:true}).click();
  await expect(page.getByRole('button',{name:'Next lesson',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'MCQs',exact:true}).click();
  await page.getByLabel('Question difficulty').selectOption('Easy');
  await expect(page.locator('article')).toHaveCount(12);
  await page.getByRole('button',{name:'Notes',exact:true}).click();
  const bundle=JSON.parse(fs.readFileSync(bundlePath,'utf8'));
  for(let i=0;i<bundle.lessons.length;i++) {
    await page.getByLabel('Lesson',{exact:true}).selectOption(String(i));
    const count=(bundle.lessons[i].notes_markdown.match(/```mermaid/g)||[]).length;
    if(count) await expect(page.locator('[data-study-diagram] svg')).toHaveCount(count,{timeout:25000});
    await expect(page.locator('.katex-error')).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width+1);
    if(i===12) await page.screenshot({path:`test-results/respiration-${test.info().project.name}.png`,fullPage:false});
  }
  await page.getByRole('button',{name:'Exercises',exact:true}).click();
  await expect(page.getByText('L016-E001',{exact:true})).toBeVisible();
  await page.screenshot({path:`test-results/study-pack-${test.info().project.name}.png`,fullPage:false});
});
test('preview rejects malformed packs and does not execute embedded HTML', async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('prepvault_token','preview-fixture'));
  await page.route(url=>url.pathname.startsWith('/api/'),route=>route.fulfill({json:new URL(route.request().url()).pathname==='/api/auth/me'?{id:1,role:'admin',full_name:'Review'}:[]}));
  await page.goto('/admin/study-pack-preview');
  await page.getByLabel('Review bundle').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await expect(page.getByRole('alert')).toBeVisible();
  const bundle=JSON.parse(fs.readFileSync(bundlePath,'utf8'));
  bundle.lessons[0].notes_markdown='<img src=x onerror="window.injected=true">\n\n[bad](javascript:alert(1))';
  await page.getByLabel('Review bundle').setInputFiles({name:'safe.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bundle))});
  expect(await page.evaluate(()=>window.injected)).toBeUndefined();
  await expect(page.locator('.study-markdown a[href^="javascript:"]')).toHaveCount(0);
});
