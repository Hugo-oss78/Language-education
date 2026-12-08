// Toutes les pages accessibles depuis l'accueil s'ouvrent sans erreur, sans page vide ni débordement.
import { test, expect } from '@playwright/test';
import { fakeSpeech, watchErrors } from './helpers.js';

test('toutes les pages s’ouvrent proprement', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  await fakeSpeech(page);
  const errors = watchErrors(page);
  page.on('dialog', (d) => d.dismiss());
  const problems = [];
  const seen = new Set();
  const queue = ['#/'];
  // Écrans qui verrouillent le Mode Enfant ou lancent un examen : testés à part.
  const skip = (h) => /^#\/(kids\/(play|session)|toeic\/exam)/.test(h);
  while (queue.length && seen.size < 800) {
    const hash = queue.shift();
    if (seen.has(hash)) continue;
    seen.add(hash);
    await page.goto(hash);
    await page.waitForTimeout(150);
    const info = await page.evaluate(() => ({
      text: document.querySelector('#app')?.textContent || '',
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      links: [...document.querySelectorAll('a[href^="#/"]')].map((a) => a.getAttribute('href')),
    }));
    if (info.text.includes('Oups')) problems.push(`${hash} : page d’erreur`);
    if (info.text.trim().length < 20) problems.push(`${hash} : page vide`);
    if (info.overflow) problems.push(`${hash} : débordement horizontal`);
    for (const l of info.links) if (!seen.has(l) && !skip(l)) queue.push(l);
  }
  expect(seen.size).toBeGreaterThan(400);
  expect(problems).toEqual([]);
  expect(errors).toEqual([]);
});
