// Aides partagées par les tests navigateur.
import { expect } from '@playwright/test';

// Voix d'un iPhone typique : voix compactes, améliorées, premium et voix « gadget ».
export const IOS_VOICES = [
  { name: 'Daniel', lang: 'en-GB', voiceURI: 'com.apple.voice.compact.en-GB.Daniel', default: true },
  { name: 'Serena (Premium)', lang: 'en-GB', voiceURI: 'com.apple.voice.premium.en-GB.Serena' },
  { name: 'Samantha (Enhanced)', lang: 'en-US', voiceURI: 'com.apple.voice.enhanced.en-US.Samantha' },
  { name: 'Karen', lang: 'en-AU', voiceURI: '' },
  { name: 'Eddy (anglais)', lang: 'en-GB', voiceURI: 'com.apple.eloquence.en-GB.Eddy' },
  { name: 'Albert', lang: 'en-US', voiceURI: 'com.apple.speech.synthesis.voice.Albert' },
  { name: 'Mónica', lang: 'es-ES', voiceURI: 'com.apple.voice.compact.es-ES.Monica' },
  { name: 'Damayanti', lang: 'id-ID', voiceURI: 'com.apple.voice.compact.id-ID.Damayanti' },
  { name: 'Majed', lang: 'ar-001', voiceURI: 'com.apple.voice.compact.ar-001.Maged' },
];

// Synthèse vocale simulée. Elle enregistre ce qui est dit (window.__said) et peut imiter Safari :
//   safari : la voix choisie est ignorée si la langue de la phrase ne correspond pas à la sienne ;
//   blocked : la voix reste muette (comme Safari sans appui de l'utilisateur).
export async function fakeSpeech(page, { voices = IOS_VOICES, safari = false, blocked = false } = {}) {
  await page.addInitScript(({ voices, safari, blocked }) => {
    window.__said = [];
    window.__allowSpeech = !blocked;
    const synth = {
      speaking: false,
      pending: false,
      speak(u) {
        if (!window.__allowSpeech) return;
        const used = !u.voice ? null
          : safari && u.voice.lang !== u.lang ? voices.find((v) => v.lang === u.lang && v.default) || voices[0] : u.voice;
        window.__said.push({ text: u.text, voice: used ? used.name : null, lang: u.lang });
        setTimeout(() => { u.onstart?.(); setTimeout(() => u.onend?.(), 5); }, 5);
      },
      cancel() {},
      getVoices: () => voices,
      addEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  }, { voices, safari, blocked });
}

export const said = (page) => page.evaluate(() => window.__said);

// Erreurs JavaScript et requêtes en échec pendant un test.
export function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.url().startsWith('http://localhost:8765/') && r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}

// Répond à n'importe quel exercice de séance jusqu'à l'écran de fin (ou un nombre d'écrans maximum).
export async function answerUntilEnd(page, { max = 300, until = '.step-done, .score' } = {}) {
  for (let n = 0; n < max; n++) {
    if (await page.locator(until).count()) return true;
    if (await page.locator('#continue').count()) { await page.locator('#continue').click(); continue; }
    const choice = page.locator('.choice:not([disabled])').first();
    if (await choice.count()) { await choice.click(); continue; }
    const input = page.locator('form input:not([disabled]):not([type=hidden])').first();
    if (await input.count()) { await input.fill('x'); await input.press('Enter'); continue; }
    const tiles = page.locator('.tile:not([disabled])');
    if (await tiles.count()) { await tiles.first().click(); continue; }
    const other = page.locator('#reveal, .grade, .controls .btn').first();
    if (await other.count()) { await other.click(); continue; }
    await page.waitForTimeout(100);
  }
  return page.locator(until).count();
}

// Appui long au doigt (vrais événements tactiles) sur un élément.
export async function longPress(page, selector, ms = 2300) {
  const box = await page.locator(selector).boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
  await page.waitForTimeout(ms);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

// Ouvre la porte parentale du Mode Enfant (appui long puis bonne réponse au calcul).
export async function openParentGate(page) {
  await longPress(page, '#parent-gate');
  const q = await page.locator('.gate-q').textContent();
  const [, a, b] = q.match(/(\d+) \+ (\d+)/);
  await page.locator(`.gate-options [data-n="${Number(a) + Number(b)}"]`).click();
  await expect(page.locator('#start')).toBeVisible();
}

// Donne une progression de départ (localStorage) avant le chargement de l'app.
export async function seedStorage(page, key, value) {
  await page.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [key, JSON.stringify(value)]);
}
