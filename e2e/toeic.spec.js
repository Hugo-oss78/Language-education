// TOEIC blanc : examen complet, compteur, aide, son bloqué (iPhone), fin du chrono, entraînement.
import { test, expect } from '@playwright/test';
import { fakeSpeech, watchErrors } from './helpers.js';

test('examen complet : 50 questions, réponses non écrites aux parties 1–2, résultat et historique', async ({ page }) => {
  test.setTimeout(120_000);
  await fakeSpeech(page);
  const errors = watchErrors(page);
  await page.goto('#/toeic');
  await expect(page.locator('.toeic-test')).toHaveCount(2);
  await page.locator('a[href="#/toeic/exam/1"]').click();
  await page.locator('#begin').click();
  await expect(page.locator('.counter')).toHaveText('1/50');
  await expect(page.locator('.toeic-hint')).toBeVisible();
  let questions = 0;
  for (let n = 0; n < 40; n++) {
    if (/#\/toeic\/result/.test(page.url())) break;
    if (await page.locator('#start-reading').count()) { await page.locator('#start-reading').click(); continue; }
    const part = Number((await page.locator('.kind-chip').textContent()).match(/Partie (\d)/)[1]);
    const groups = page.locator('.toeic-choices');
    const count = await groups.count();
    if (part <= 2) await expect(groups.first().locator('.choice span')).toHaveCount(0);
    for (let i = 0; i < count; i++) await groups.nth(i).locator('.choice').first().click();
    questions += count;
    await page.locator('#next').click();
  }
  expect(questions).toBe(50);
  await expect(page.locator('.toeic-scores')).toBeVisible();
  await expect(page.locator('h1')).toContainText('/ 990');
  await page.goto('#/toeic');
  await expect(page.locator('.toeic-history li')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('aide « Afficher le texte des réponses » : réponses écrites et score marqué', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto('#/toeic/exam');
  await page.locator('#aid').check();
  await page.locator('#begin').click();
  await expect(page.locator('.toeic-choices .choice span')).toHaveCount(4);
});

test('son bloqué comme sur iPhone : bouton « Lancer l’écoute »', async ({ page }) => {
  await fakeSpeech(page, { blocked: true });
  await page.goto('#/toeic/exam');
  await page.locator('#begin').click();
  await expect(page.locator('#start-audio')).toBeVisible({ timeout: 6000 });
  await page.evaluate(() => { window.__allowSpeech = true; });
  await page.locator('#start-audio').click();
  await expect(page.locator('#audio-state')).toContainText('Fin de l’enregistrement', { timeout: 6000 });
});

test('la lecture se termine seule à la fin du chrono', async ({ page }) => {
  await page.clock.install();
  await fakeSpeech(page);
  await page.goto('#/toeic/exam');
  await page.locator('#begin').click();
  for (let n = 0; n < 20 && !(await page.locator('#start-reading').count()); n++) await page.locator('#next').click();
  await page.locator('#start-reading').click();
  await expect(page.locator('#timer')).toBeVisible();
  await page.clock.fastForward('19:05');
  await expect(page.locator('.toeic-scores')).toBeVisible();
});

test('entraînement : correction immédiate et transcription', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto('#/toeic/train/2');
  await page.locator('#begin').click();
  await page.locator('.choice').first().click();
  await expect(page.locator('.toeic-explain')).toBeVisible();
  await expect(page.locator('.toeic-transcript')).toBeVisible();
  await expect(page.locator('#replay')).toBeVisible();
});

test('TOEIC blanc n°2 : 50 nouvelles questions, résultat rattaché au bon test', async ({ page }) => {
  test.setTimeout(120_000);
  await fakeSpeech(page);
  const errors = watchErrors(page);
  await page.goto('#/toeic');
  await page.locator('a[href="#/toeic/exam/2"]').click();
  await page.locator('#begin').click();
  await expect(page.locator('.counter')).toHaveText('1/50');
  let questions = 0;
  for (let n = 0; n < 40; n++) {
    if (/#\/toeic\/result/.test(page.url())) break;
    if (await page.locator('#start-reading').count()) { await page.locator('#start-reading').click(); continue; }
    const groups = page.locator('.toeic-choices');
    const count = await groups.count();
    for (let i = 0; i < count; i++) await groups.nth(i).locator('.choice').last().click();
    questions += count;
    await page.locator('#next').click();
  }
  expect(questions).toBe(50);
  await expect(page.locator('.eyebrow')).toContainText('TOEIC blanc n°2');
  await expect(page.locator('.toeic-review-item').first()).toBeVisible();
  await page.goto('#/toeic');
  await expect(page.locator('.toeic-history li')).toContainText('TOEIC blanc n°2');
  await expect(page.locator('a[href="#/toeic/exam/2"] .kicker')).toContainText('meilleur score');
  expect(errors).toEqual([]);
});

test('partie 1 : de vraies photos qui se chargent, avec crédit, sans légende qui donne la réponse', async ({ page }) => {
  await fakeSpeech(page);
  const errors = watchErrors(page);
  await page.goto('#/toeic/train/1');
  await page.locator('#begin').click();
  for (let i = 0; i < 6; i++) {
    const img = page.locator('.toeic-photo img');
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth)).toBeGreaterThan(400);
    await expect(page.locator('.toeic-credit')).toContainText('CC');
    await expect(page.locator('.toeic-photo figcaption')).not.toContainText('Image simplifiée');
    await page.locator('.toeic-choices .choice').first().click();
    await page.locator('#next').click();
  }
  await page.goto('#/toeic');
  await expect(page.locator('.toeic-credits li')).toHaveCount(6);
  expect(errors).toEqual([]);
});
