// Parcours d'apprentissage du mode adulte : séance, étape, dialogue, ajout de mot, test de niveau.
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { fakeSpeech, watchErrors, answerUntilEnd, seedStorage, said } from './helpers.js';

test.beforeEach(async ({ page }) => {
  await fakeSpeech(page);
});

test('séance complète, puis statistiques et sauvegarde de la progression', async ({ page }) => {
  const errors = watchErrors(page);
  await seedStorage(page, 'lingua.v1', { settings: { newPerDay: 4 } });
  await page.goto('#/session/es/saludos?learn=1');
  expect(await answerUntilEnd(page)).toBeTruthy();
  await expect(page.locator('.score')).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('lingua.v1')));
  expect(Object.keys(stored.progress).length).toBeGreaterThan(0);
  await page.goto('#/stats');
  await expect(page.locator('.tiles')).toContainText('mot');
  expect(errors).toEqual([]);
});

test('« Continuer l’étape » relance bien une séance (lien vers la même adresse)', async ({ page }) => {
  await seedStorage(page, 'lingua.v1', { settings: { newPerDay: 3 } });
  await page.goto('#/session/en/phrasal-verbs?learn=1');
  await answerUntilEnd(page, { until: '.step-done' });
  const link = page.locator('.step-done a.btn');
  await expect(link).toHaveAttribute('href', await page.evaluate(() => location.hash));
  await link.click();
  await expect(page.locator('.step-done')).toHaveCount(0);
  await expect(page.locator('.kind-chip')).toBeVisible();
});

test('écoute : le texte entendu s’affiche ; « J’avais raison » s’annule et résiste au double appui', async ({ page }) => {
  let heard = false;
  let override = false;
  for (let round = 0; round < 15 && !(heard && override); round++) {
    await page.goto(`?r=${round}#/quiz/en/all`);
    for (let n = 0; n < 12 && !(heard && override); n++) {
      if (!heard && await page.locator('#heard').count()) {
        await page.locator('.choice').first().click();
        await expect(page.locator('.heard strong')).not.toBeEmpty();
        heard = true;
      } else if (!override && await page.locator('input[name="guess"]').count()) {
        await page.locator('input[name="guess"]').fill('n’importe quoi');
        await page.locator('input[name="guess"]').press('Enter');
        await expect(page.locator('.mine')).toContainText('n’importe quoi');
        const btn = page.locator('#override');
        await btn.dblclick();
        await expect(page.locator('.verdict')).toContainText('Compté comme juste');
        await expect(btn).toContainText('Annuler');
        await expect(page.locator('#continue')).toBeVisible();
        await page.waitForTimeout(700);
        await btn.click();
        await expect(page.locator('.verdict')).toContainText('Pas tout à fait');
        override = true;
      } else {
        const choice = page.locator('.choice:not([disabled])').first();
        if (await choice.count()) await choice.click();
        else {
          const input = page.locator('form input:not([disabled])').first();
          if (await input.count()) { await input.fill('x'); await input.press('Enter'); }
          else if (await page.locator('.tile:not([disabled])').count()) await page.locator('.tile:not([disabled])').first().click();
        }
      }
      if (await page.locator('#continue').count()) await page.locator('#continue').click();
    }
  }
  expect(heard).toBe(true);
  expect(override).toBe(true);
});

test('dialogue : trois questions puis score', async ({ page }) => {
  await page.goto('#/dialogue/en/airport');
  for (let i = 0; i < 3; i++) {
    await page.locator('.dia-q .choice:not([disabled])').first().click();
    await page.waitForTimeout(1000);
  }
  await expect(page.locator('.dia-score')).toContainText('sur 3');
});

test('ajouter un mot avec une proposition de traduction en ligne', async ({ page }) => {
  await page.route(/mymemory/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ responseData: { translatedText: 'chouette' }, responseStatus: 200 }) }));
  await page.goto('#/add/en');
  await page.locator('#add-form input[name="word"]').fill('owl');
  await page.locator('#add-form button[type=submit]').click();
  await expect(page.locator('#add-result')).toContainText('Nouveau mot');
  await page.locator('#suggest').click();
  await page.locator('[data-pick="chouette"]').click(); // la proposition s'affiche en bouton à toucher
  await expect(page.locator('#add-result input[name="translation"]')).toHaveValue('chouette');
  await page.locator('#add-result button[type=submit], #add-result .btn.primary').first().click();
  await expect(page.locator('#add-result')).toContainText('Ajouté');
  await page.goto('#/browse/en/mes-mots');
  await expect(page.locator('#app')).toContainText('owl');
});

test('test de niveau : une débutante commence à A1, un placement B1 commence à B1', async ({ page }) => {
  await page.goto('#/lang/en');
  await page.locator('.placement-card').click();
  await page.locator('#go').click();
  for (let i = 0; i < 5; i++) {
    await page.locator('#dunno:not([disabled])').click();
    await page.waitForTimeout(1200);
  }
  await expect(page.locator('h1')).toContainText('A1');
  await page.locator('#save').click();
  await expect(page).toHaveURL(/#\/path\/en/);

  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('lingua.v1')); d.placement.en.level = 'B1'; localStorage.setItem('lingua.v1', JSON.stringify(d)); });
  await page.goto('?b1#/lang/en');
  await expect(page.locator('.path-next')).toContainText('Seuil');
});

test('choix de la voix : la voix choisie est bien utilisée, même sur Safari', async ({ page }) => {
  await fakeSpeech(page, { safari: true }); // remplace la voix simulée par une qui imite Safari
  await page.goto('#/settings');
  await expect(page.locator('[data-voice="en"] option').first()).toContainText('Serena');
  for (const [id, name] of [['com.apple.voice.enhanced.en-US.Samantha', 'Samantha (Enhanced)'], ['Karen', 'Karen'], ['com.apple.voice.compact.en-GB.Daniel', 'Daniel']]) {
    await page.locator('[data-voice="en"]').selectOption(id);
    await expect.poll(async () => (await said(page)).at(-1)?.voice).toBe(name);
  }
  await expect(page.locator('[data-voice="en"] option[value*="Eddy"]')).toContainText('robotique');
});

test('FSRS : une progression de l’ancien algorithme se convertit sans erreur', async ({ page }) => {
  const errors = watchErrors(page);
  await seedStorage(page, 'lingua.v1', { settings: { newPerDay: 4 } });
  await page.goto('#/session/es/saludos?learn=1');
  expect(await answerUntilEnd(page)).toBeTruthy();
  // On remet la progression au format de l'ancien algorithme (SM-2), avec des cartes à revoir.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('lingua.v1'));
    for (const id of Object.keys(data.progress)) {
      data.progress[id] = { ease: 2.5, interval: 5, reps: 2, lapses: 0, due: Date.now() - 1000, seen: true };
    }
    localStorage.setItem('lingua.v1', JSON.stringify(data));
  });
  await page.goto('#/stats');
  await expect(page.locator('.tiles')).toBeVisible();
  await page.goto('#/session/es/saludos');
  expect(await answerUntilEnd(page)).toBeTruthy();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('lingua.v1')).progress);
  const states = Object.values(stored);
  expect(states.some((s) => s.stability > 0 && s.difficulty >= 1 && s.ease === undefined)).toBe(true);
  expect(errors).toEqual([]);
});

test('séance écriture : phrases à traduire, reconstruire ou écrire sous la dictée', async ({ page }) => {
  const errors = watchErrors(page);
  await fakeSpeech(page);
  await seedStorage(page, 'lingua.v1', { settings: { newPerDay: 6 } });
  // Sans mot appris : message d'accueil.
  await page.goto('#/session/en/all?mode=write');
  await expect(page.locator('h1')).toContainText('Pas encore de mots');
  // On apprend quelques mots, puis la séance écriture ne propose que de la production.
  await page.goto('#/session/en/all');
  expect(await answerUntilEnd(page)).toBeTruthy();
  await page.goto('#/lang/en');
  await page.locator('a[href$="?mode=write"]').click();
  const labels = new Set();
  for (let n = 0; n < 60 && !(await page.locator('.score').count()); n++) {
    const chip = page.locator('.kind-chip span').first();
    if (await chip.count()) labels.add((await chip.textContent()).trim());
    if (await page.locator('.initials').count()) await expect(page.locator('.initials')).toContainText('_');
    const input = page.locator('input[name="guess"]');
    if (await input.count()) {
      await input.fill('something else entirely');
      await input.press('Enter');
      // Réponse fausse : on la compte comme juste (« J'avais raison ») pour finir la séance.
      if (await page.locator('#override').count()) await page.locator('#override').click();
    }
    else if (await page.locator('.tile:not([disabled])').count()) await page.locator('.tile:not([disabled])').first().click();
    else if (await page.locator('#check:not([disabled])').count()) await page.locator('#check').click();
    if (await page.locator('#continue').count()) await page.locator('#continue').click();
  }
  await expect(page.locator('.score')).toBeVisible();
  expect([...labels].some((l) => ['Traduis la phrase', 'Reconstruis la phrase', 'Dictée'].includes(l))).toBe(true);
  expect(errors).toEqual([]);
});

test('lire & écouter : une histoire, sa traduction, un mot ajouté et les questions', async ({ page }) => {
  const errors = watchErrors(page);
  await fakeSpeech(page);
  await page.goto('#/lang/es');
  await page.locator('#read-link').click();
  await expect(page.locator('#stories .dialogue-card')).toHaveCount(3);
  await expect(page.locator('#dialogues .dialogue-card').first()).toBeVisible();
  await page.locator('#stories .dialogue-card').first().click();
  await expect(page.locator('h1')).toContainText('La famille de Lucía');
  // Toucher une phrase la fait lire.
  await page.locator('.sent').nth(1).click();
  await expect.poll(async () => (await said(page)).map((u) => u.text)).toContain('Tengo veinte años y estudio inglés.');
  // Traduction affichée à la demande.
  await expect(page.locator('.par-fr').first()).toBeHidden();
  await page.locator('#toggle-fr').click();
  await expect(page.locator('.par-fr').first()).toBeVisible();
  // Un mot du lexique rejoint « Mes mots ».
  await page.locator('.add-g').first().click();
  await expect(page.locator('.toast').last()).toContainText('Mes mots');
  const own = await page.evaluate(() => JSON.parse(localStorage.getItem('lingua.v1')).customDecks.es[0].cards[0]);
  expect(own.term).toBe('el cocinero');
  expect(own.example).toContain('cocinero');
  // Questions : la bonne réponse est l'option d'origine n° 0, on la retrouve par son texte.
  const answers = ['à Valence', 'cuisinier', 'que le chien dort dans le lit'];
  for (const a of answers) {
    await page.locator('#story-quiz .choice', { hasText: a }).click();
    await page.waitForTimeout(950);
  }
  await expect(page.locator('#story-quiz .score')).toContainText('100');
  const best = await page.evaluate(() => JSON.parse(localStorage.getItem('lingua.v1')).stories['es:familia-lucia'].best);
  expect(best).toBe(100);
  await page.goto('#/read/es');
  await expect(page.locator('#stories .badge').first()).toContainText('100%');
  expect(errors).toEqual([]);
});

test('profils adultes : chacun sa progression sur le même appareil', async ({ page }) => {
  const errors = watchErrors(page);
  page.on('dialog', (d) => d.accept());
  await seedStorage(page, 'lingua.v1', { settings: { newPerDay: 4 } });
  // Le profil d'origine apprend quelques mots.
  await page.goto('#/session/es/saludos?learn=1');
  expect(await answerUntilEnd(page)).toBeTruthy();
  const mine = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('lingua.v1')).progress).length);
  expect(mine).toBeGreaterThan(0);
  // Ajout de Marion depuis les réglages, puis passage sur son profil.
  await page.goto('#/settings');
  await page.locator('#profiles-link').click();
  await page.locator('#add-profile input').fill('Marion');
  await page.locator('#add-profile button').click();
  await expect(page.locator('.profile-card')).toHaveCount(2);
  await page.locator('[data-use]').click();
  await page.waitForURL(/#\/$/);
  await expect(page.locator('#profile-chip')).toContainText('Marion');
  // Marion commence de zéro ; ses réponses vont dans sa propre sauvegarde.
  await page.goto('#/session/es/saludos?learn=1');
  expect(await answerUntilEnd(page)).toBeTruthy();
  const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('lingua.v1')));
  expect(keys.length).toBe(2);
  const before = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('lingua.v1')).progress).length);
  expect(before).toBe(mine);
  // Retour au profil d'origine : sa progression est intacte, puis suppression de Marion.
  await page.goto('#/profiles');
  await page.locator('[data-use]').click();
  await page.waitForURL(/#\/$/);
  await expect(page.locator('#profile-chip')).toContainText('Moi');
  await page.goto('#/profiles');
  await page.locator('[data-remove]').click();
  await expect(page.locator('.profile-card')).toHaveCount(1);
  const left = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('lingua.v1')));
  expect(left).toEqual(['lingua.v1']);
  expect(errors).toEqual([]);
});

test('mots qui coincent : séance ciblée sur les mots souvent oubliés', async ({ page }) => {
  const errors = watchErrors(page);
  await seedStorage(page, 'lingua.v1', { settings: { newPerDay: 5 } });
  await page.goto('#/session/es/all?mode=stuck');
  await expect(page.locator('h1')).toContainText('Aucun mot ne coince');
  await page.goto('#/session/es/saludos?learn=1');
  expect(await answerUntilEnd(page)).toBeTruthy();
  // Trois mots deviennent « coriaces » (oubliés 3 fois), à revoir plus tard seulement.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('lingua.v1'));
    Object.keys(data.progress).slice(0, 3).forEach((id) => {
      Object.assign(data.progress[id], { lapses: 3, difficulty: 8.5, due: Date.now() + 5 * 864e5 });
    });
    localStorage.setItem('lingua.v1', JSON.stringify(data));
  });
  await page.goto('#/lang/es');
  // Au moins ces 3 mots (d'autres ont pu être ratés pendant la séance ci-dessus).
  const n = Number(await page.locator('#stuck-link .badge').textContent());
  expect(n).toBeGreaterThanOrEqual(3);
  await page.locator('#stuck-link').click();
  await expect(page.locator('.kind-chip')).toContainText('Mots qui coincent');
  await expect(page.locator('.session-head')).toContainText(`/${Math.min(n, 15)}`);
  expect(await answerUntilEnd(page)).toBeTruthy();
  expect(errors).toEqual([]);
});

test('sauvegarde complète : rappel sur l’accueil, fichier unique, restauration sur un autre appareil', async ({ page, browser }) => {
  const errors = watchErrors(page);
  // 25 mots vus, jamais sauvegardé, un 2e profil et des données du Mode Enfant.
  await page.addInitScript(() => {
    if (localStorage.getItem('lingua.v1')) return;
    const progress = {};
    for (let i = 0; i < 25; i++) progress[`en:x:${i}`] = { seen: true, reps: 1, lapses: 0, due: Date.now() + 864e5, stability: 2, difficulty: 5, interval: 2 };
    localStorage.setItem('lingua.v1', JSON.stringify({ progress }));
    localStorage.setItem('lingua.profiles', JSON.stringify({ active: 'main', list: [{ id: 'main', name: 'Moi', hue: '#e3b35a' }, { id: 'p1', name: 'Marion', hue: '#7fb6d9' }] }));
    localStorage.setItem('lingua.v1.p1', JSON.stringify({ progress: { 'es:y:1': { seen: true } } }));
    localStorage.setItem('lingua.kids.v1', JSON.stringify({ version: 2, profiles: [] }));
  });
  await page.goto('#/');
  await expect(page.locator('#backup-reminder')).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#backup-now').click()]);
  await expect(page.locator('#backup-reminder')).toHaveCount(0);
  const file = await download.path();
  const saved = JSON.parse(readFileSync(file, 'utf8'));
  expect(Object.keys(saved.keys)).toEqual(expect.arrayContaining(['lingua.v1', 'lingua.v1.p1', 'lingua.profiles', 'lingua.kids.v1']));
  // Plus de rappel après la sauvegarde ; la date s'affiche dans les réglages.
  await page.reload();
  await expect(page.locator('#backup-reminder')).toHaveCount(0);
  await page.goto('#/settings');
  await expect(page.locator('#last-backup')).toContainText('Dernière sauvegarde');
  // Autre « appareil » vide : on restaure le fichier, tout revient (profils compris).
  const base = page.url().split('#')[0];
  const otherCtx = await browser.newContext();
  const other = await otherCtx.newPage();
  other.on('dialog', (d) => d.accept());
  await other.goto(`${base}#/settings`);
  await other.locator('#import').setInputFiles(file);
  await other.waitForURL(/#\/$/);
  await expect(other.locator('#profile-chip')).toContainText('Moi');
  const restored = await other.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('lingua.')).sort());
  expect(restored).toEqual(expect.arrayContaining(['lingua.v1', 'lingua.v1.p1', 'lingua.profiles', 'lingua.kids.v1']));
  await otherCtx.close();
  expect(errors).toEqual([]);
});

test('remettre dans l’ordre : une phrase juste se valide (bug « Vérifier » sans effet)', async ({ page }) => {
  const errors = watchErrors(page);
  let checked = 0;
  for (let round = 0; round < 15 && !checked; round++) {
    await page.goto(`?r=${round}#/quiz/en/all`);
    for (let n = 0; n < 12 && !checked; n++) {
      if (await page.locator('.order-bank').count()) {
        // Bonne réponse : on lit la phrase attendue dans les données, puis on touche les étiquettes dans l'ordre.
        const fr = (await page.locator('.prompt-fr').textContent()).trim();
        const answer = await page.evaluate(async (f) => {
          const en = (await import('/data/en.js')).default;
          for (const d of en.decks) for (const c of d.cards) if (c.fr === f && d.type === 'sentences') return c.term.split(' / ')[0];
          return null;
        }, fr);
        const exact = (w) => new RegExp(`^\\s*${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
        for (const w of answer.trim().split(/\s+/)) await page.locator('.order-bank .tile:not([disabled])').filter({ hasText: exact(w) }).first().click();
        await page.locator('#check').click();
        await expect(page.locator('.verdict.ok')).toBeVisible();
        await expect(page.locator('#continue')).toBeVisible();
        checked++;
        break;
      }
      const c = page.locator('.choice:not([disabled])').first();
      if (await c.count()) await c.click();
      else if (await page.locator('form input:not([disabled])').count()) { await page.locator('form input').first().fill('x'); await page.locator('form input').first().press('Enter'); }
      if (await page.locator('#continue').count()) await page.locator('#continue').click();
    }
  }
  expect(checked).toBe(1);
  expect(errors).toEqual([]);
});
