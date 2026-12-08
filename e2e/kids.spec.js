// Mode Enfant : profil, séance complète dans les 5 langues, porte parentale, verrou, zoom bloqué.
import { test, expect } from '@playwright/test';
import { fakeSpeech, watchErrors, openParentGate, longPress } from './helpers.js';

async function playSession(page) {
  const kinds = [];
  for (let n = 0; n < 40 && (await page.evaluate(() => location.hash)) === '#/kids/session'; n++) {
    await page.waitForTimeout(200);
    if (await page.locator('#home').count()) { kinds.push('bye'); await page.locator('#home').click(); break; }
    if (await page.locator('[data-done]:not([disabled])').count()) { kinds.push('mission'); await page.locator('[data-done]').click(); continue; }
    if (await page.locator('[data-done][disabled]').count()) continue; // mission enregistrée, la suite arrive
    if (await page.locator('.kid-parent-strip:not([hidden]) [data-said]').count()) { kinds.push('say'); await page.locator('[data-said="child_attempt"]').click(); continue; }
    if (await page.locator('.kid-choices').count()) {
      const text = (await page.locator('.kid-big-text').first().textContent()).toLowerCase();
      const labels = await page.locator('.kid-choices .kid-card').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
      const target = labels.find((l) => text.includes(l.toLowerCase()));
      expect(target, `image cherchée dans « ${text} »`).toBeTruthy();
      kinds.push('find');
      await page.locator(`.kid-card[aria-label="${target}"]`).click({ force: true });
      await page.waitForTimeout(1000);
      continue;
    }
    if (await page.locator('.kid-count').count()) {
      kinds.push('touch');
      for (let i = 0; i < 3; i++) await page.locator('#pic').click();
      await expect(page.locator('.kid-count')).toHaveCount(0, { timeout: 8000 });
      continue;
    }
    if (await page.locator('#next').count()) { kinds.push('next'); await page.locator('#next').click(); }
  }
  return kinds;
}

test('profil, séance complète dans les 5 langues, porte parentale et verrou', async ({ page }) => {
  test.setTimeout(180_000);
  await fakeSpeech(page);
  const errors = watchErrors(page);
  await page.goto('#/kids');
  await page.locator('[name=name]').fill('Tim');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('#start')).toBeVisible();
  for (const code of ['en', 'es', 'id', 'ne', 'ar']) {
    await page.locator(`[data-lang="${code}"]`).click();
    await expect(page.locator(`[data-lang="${code}"][aria-pressed="true"]`)).toBeVisible();
    await page.locator('#start').click();
    await page.locator('#play').click();
    const kinds = await playSession(page);
    expect(kinds, code).toContain('bye');
    expect(kinds, code).toContain('find');
    await expect(page.locator('#play')).toBeVisible();
    await openParentGate(page);
  }
  // Verrou : en mode enfant, on ne peut pas aller ailleurs.
  await page.locator('#start').click();
  await expect(page.locator('#play')).toBeVisible();
  await page.goto('#/settings');
  await expect(page).toHaveURL(/#\/kids\/play/);
  expect(errors).toEqual([]);
});

test('porte parentale : un appui court ne suffit pas', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto('#/kids');
  await page.locator('[name=name]').fill('Tim');
  await page.locator('button[type=submit]').click();
  await page.locator('#start').click();
  await longPress(page, '#parent-gate', 700);
  await expect(page.locator('.gate-q')).toHaveCount(0);
  await longPress(page, '#parent-gate', 2300);
  await expect(page.locator('.gate-q')).toBeVisible();
});

test('zoom bloqué en mode enfant, possible ailleurs', async ({ page }) => {
  await fakeSpeech(page);
  const cdp = await page.context().newCDPSession(page);
  const pinch = async () => {
    const pts = (d) => [{ x: 195 - d, y: 420, id: 1 }, { x: 195 + d, y: 420, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(20) });
    for (let d = 25; d <= 150; d += 5) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(d) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
    return page.evaluate(() => visualViewport.scale);
  };
  await page.goto('#/method');
  expect(await pinch()).toBeGreaterThan(1.5);
  await page.goto('?k#/kids');
  await page.locator('[name=name]').fill('Tim');
  await page.locator('button[type=submit]').click();
  await page.locator('#start').click();
  await expect(page.locator('#play')).toBeVisible();
  expect(await pinch()).toBe(1);
});
