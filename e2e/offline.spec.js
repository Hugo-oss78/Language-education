// Hors ligne : une fois l'app ouverte, elle fonctionne sans réseau.
import { test, expect } from '@playwright/test';
import { fakeSpeech } from './helpers.js';

test.use({ serviceWorkers: 'allow' });

test('les pages principales s’ouvrent sans réseau', async ({ page, context }) => {
  await fakeSpeech(page);
  await page.goto('#/');
  await expect(page.locator('.lang-list')).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  for (const hash of ['#/', '#/lang/ne', '#/session/ar/all', '#/kids', '#/toeic', '#/placement/es', '#/stats']) {
    await page.goto(`?offline${hash}`);
    await expect(page.locator('#app'), hash).not.toContainText('Oups');
    expect((await page.locator('#app').textContent()).length, hash).toBeGreaterThan(40);
  }
  await context.setOffline(false);
});
