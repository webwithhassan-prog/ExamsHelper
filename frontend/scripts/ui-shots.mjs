// Captures review screenshots of the core study loop against a running dev
// server (default http://127.0.0.1:5173) and backend. Usage:
//   node scripts/ui-shots.mjs <outDir> [tokenFile] [subjectId] [unitId]
// The token file holds a bearer token for a local test student; without it only
// public pages are captured. Nothing here writes to the API.
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const [outDir = 'shots', tokenFile, subjectId = '378', unitId = '4533'] = process.argv.slice(2);
const base = process.env.BASE_URL || 'http://127.0.0.1:5173';
const token = tokenFile ? fs.readFileSync(tokenFile, 'utf8').trim() : null;
fs.mkdirSync(outDir, { recursive: true });

const publicPages = [['landing', '/'], ['login', '/login'], ['register', '/register']];
const privatePages = [
  ['dashboard', '/dashboard'], ['explore', '/explore'],
  ['reader', `/study/${subjectId}/unit/${unitId}`], ['mcq', `/simulator?subjectId=${subjectId}`],
  ['bsn-hub', '/bsn-mcqs'], ['learning-plan', '/learning-plan'], ['mistakes', '/simulator?mode=mistakes'],
];

const browser = await chromium.launch({ channel: 'chrome' });
for (const [label, width, height, mobile] of [['1280', 1280, 900, false], ['360', 360, 800, true]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
  for (const [name, url] of publicPages) {
    await page.goto(base + url, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(outDir, `${name}-${label}.png`), fullPage: true });
  }
  if (token) {
    await page.evaluate(t => localStorage.setItem('prepvault_token', t), token);
    for (const [name, url] of privatePages) {
      await page.goto(base + url, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 1) console.log(`${name}@${label}: horizontal overflow ${overflow}px`);
      await page.screenshot({ path: path.join(outDir, `${name}-${label}.png`), fullPage: true });
      await page.screenshot({ path: path.join(outDir, `${name}-${label}-top.png`) });
    }
  }
  await context.close();
}
await browser.close();
console.log('saved to', outDir);
