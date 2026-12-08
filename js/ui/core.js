import { getLanguage } from '../../data/languages.js';
import { clozeOf } from '../exercises.js';
import { flag, icon } from '../icons.js';
import { buildPath, LEVELS, stepStatus } from '../path.js';
import { isDue, isMature, isNew } from '../srs.js';
import { newCardsToday, store } from '../storage.js';
import { speakBtn } from './speech.js';

const app = document.getElementById('app');
const langCache = {};
const DEFAULT_HUE = '#e3b35a';
const OWN_DECK = 'mes-mots'; // paquet des mots ajoutés par l'utilisateur

// ---------- Données ----------

function slug(text) {
  return String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function loadLanguage(code) {
  if (!langCache[code]) {
    const mod = await import(`../../data/${code}.js`);
    langCache[code] = mod.default;
  }
  const lang = getLanguage(code);
  const { decks: base, reviewNeeded = false, dialogues = [] } = langCache[code];
  const custom = (store.customDecks[code] || []).map((d) => ({ icon: 'pen', level: 'B1', ...d, custom: true }));
  const decks = [...base, ...custom]
    .map((deck, order) => ({
      ...deck,
      order,
      hue: deck.hue || lang.hue,
      cards: deck.cards.map((c, i) => ({
        ...c,
        id: `${code}:${deck.id}:${c.key || slug(c.translit || c.term) || i}`,
        deckId: deck.id,
        level: deck.level,
        script: deck.type === 'script',
        sentence: deck.type === 'sentences',
      })),
    }))
    .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.order - b.order);
  return { decks, reviewNeeded, dialogues };
}

function stateOf(card) {
  return store.progress[card.id];
}

function counts(cards, now = Date.now()) {
  let due = 0, fresh = 0, mature = 0, learned = 0;
  for (const c of cards) {
    const s = stateOf(c);
    if (isNew(s)) fresh++;
    else if (isDue(s, now)) due++;
    if (isMature(s)) mature++;
    // « Apprise » : réussie au moins une fois (même si elle a été oubliée depuis).
    if (!isNew(s) && (s.reps >= 1 || s.lapses > 0)) learned++;
  }
  return { due, fresh, mature, learned, total: cards.length, seen: cards.length - fresh };
}

function startLevel(code) {
  return store.placement[code]?.level || null;
}

function newLeftToday(code) {
  return Math.max(0, store.settings.newPerDay - newCardsToday(code));
}

// ---------- Parcours ----------

async function loadPath(code) {
  const { decks, dialogues } = await loadLanguage(code);
  const units = buildPath(decks, dialogues);
  const deckById = Object.fromEntries(decks.map((d) => [d.id, d]));
  const dialogueById = Object.fromEntries(dialogues.map((d) => [d.id, d]));
  const statusOf = (step) => (step.type === 'dialogue'
    ? stepStatus(step, { dialogueBest: store.dialogues[`${code}:${step.id}`]?.best })
    : stepStatus(step, { deckCounts: counts(deckById[step.id].cards) }));
  const info = (step) => (step.type === 'dialogue'
    ? { title: dialogueById[step.id].title, icon: dialogueById[step.id].icon, hue: dialogueById[step.id].hue, kind: 'Dialogue' }
    : { title: deckById[step.id].title, icon: deckById[step.id].icon, hue: deckById[step.id].hue, kind: deckById[step.id].type === 'script' ? 'Alphabet' : deckById[step.id].type === 'sentences' ? 'Phrases' : 'Vocabulaire' });
  return { units, statusOf, info, deckById, dialogueById };
}

function stepHref(code, step) {
  return step.type === 'dialogue' ? `#/dialogue/${code}/${step.id}` : `#/session/${code}/${step.id}?learn=1`;
}

// ---------- Affichage ----------

function esc(text = '') {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Fonction de nettoyage de la page courante (écouteurs clavier…), appelée au changement de page.
let cleanup = null;
function onLeave(fn) {
  cleanup = fn;
}
function leavePage() {
  const fn = cleanup;
  cleanup = null;
  fn?.();
}
function render(html) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

// Même adresse : le navigateur ne signale aucun changement, on relance donc la page nous-mêmes.
function go(hash) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = message;
  document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}

function setActiveTab(name) {
  document.querySelectorAll('.tabbar a').forEach((a) => {
    const on = a.dataset.tab === name;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

// Couleur d'ambiance : le fond et les reflets suivent le thème de la leçon.
function setTheme(hue = DEFAULT_HUE) {
  document.documentElement.style.setProperty('--theme', hue);
}

function langAttrs(lang) {
  return `lang="${lang.code}" dir="${lang.dir}"`;
}

function pct(n, d) {
  return d ? Math.round((n / d) * 100) : 0;
}

function plural(n, word, pluralWord = `${word}s`) {
  return `${n} ${n > 1 ? pluralWord : word}`;
}

// Bandeau : drapeaux et icônes du thème qui flottent au-dessus d'une vague.
// Disposition pseudo-aléatoire, mais stable pour une même page.
function banner(items, { compact = false } = {}) {
  const key = items.map((it) => it.flag || it.icon).join('|');
  let seed = [...key].reduce((h, ch) => (h * 31 + ch.codePointAt(0)) >>> 0, 7);
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const slots = compact ? 6 : 8;
  const floaties = Array.from({ length: slots }, (_, i) => {
    const it = items[i % items.length];
    const x = ((i + 0.5) / slots) * 100 + (rand() - 0.5) * 7;
    const y = (compact ? 6 : 12) + rand() * (compact ? 30 : 64);
    const r = Math.round((rand() - 0.5) * 22);
    const size = (compact ? 26 : 32) + rand() * (compact ? 8 : 14);
    const delay = (rand() * 6).toFixed(1);
    const inner = it.flag ? flag(it.flag) : `<span class="orb" style="--hue:${it.hue}">${icon(it.icon)}</span>`;
    return `<span class="floaty${it.flag ? ' is-flag' : ''}" style="left:calc(${x.toFixed(1)}% - ${size / 2}px);top:${y.toFixed(0)}px;width:${size.toFixed(0)}px;--r:${r}deg;animation-delay:-${delay}s">${inner}</span>`;
  }).join('');
  return `
    <div class="banner${compact ? ' compact' : ''}" aria-hidden="true">
      ${floaties}
      <svg class="wave" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 22C50 4 100 4 150 20s100 18 150 2 75-12 100-4"/></svg>
    </div>`;
}

function interleave(flags, icons) {
  if (!icons.length) return flags.map((f) => ({ flag: f }));
  return icons.flatMap((it, i) => [{ flag: flags[i % flags.length] }, it]);
}

function pageHead({ back, eyebrow, mark = icon('globe'), title, lede, saved }) {
  return `
    <header class="page-head">
      ${back ? `<a class="back" href="${back.href}">${icon('back')} ${esc(back.label)}</a>` : ''}
      ${eyebrow ? `<div class="eyebrow"><span class="ring">${mark}</span>${esc(eyebrow)}</div>` : ''}
      <h1>${title}</h1>
      ${lede ? `<p class="lede">${lede}</p>` : ''}
      ${saved ? `<p class="saved">${icon('check')} ${saved}</p>` : ''}
    </header>`;
}

function progressBar(value, label) {
  return `<span class="progress" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label)}"><span style="width:${value}%"></span></span>`;
}

// ---------- Morceaux partagés ----------

function exampleHtml(card, lang, { highlight = true } = {}) {
  if (!card.example) return '';
  const cz = highlight ? clozeOf(card) : null;
  const sentence = cz ? `${esc(cz.before)}<mark>${esc(cz.answer)}</mark>${esc(cz.after)}` : esc(card.example);
  return `
    <div class="example">
      <p ${langAttrs(lang)}>${sentence} ${speakBtn(card.example, 'small')}</p>
      ${card.exampleTr ? `<p class="translit">${esc(card.exampleTr)}</p>` : ''}
      ${card.exampleFr ? `<p class="example-fr">${esc(card.exampleFr)}</p>` : ''}
    </div>`;
}

function tipsHtml(deck, { compact = false } = {}) {
  if (!deck.tips?.length) return '';
  const list = `<ul>${deck.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  return compact
    ? `<details class="tips-mini"><summary>${icon('book')} Fiche : ${esc(deck.title)}</summary>${list}</details>`
    : `<section class="tips glass" style="--rim:var(--gold)"><h2>${icon('book')} Fiche</h2>${list}</section>`;
}

// Paquet « Mes mots » de la langue (créé au premier ajout).
function ownDeck(code, create = false) {
  const list = (store.customDecks[code] ||= []);
  let deck = list.find((d) => d.id === OWN_DECK);
  if (!deck && create) {
    deck = { id: OWN_DECK, title: 'Mes mots', icon: 'pen', level: 'A1', hue: '#f4c76b', description: 'Les mots que tu as ajoutés toi-même.', cards: [] };
    list.unshift(deck);
  }
  return deck;
}

function $id(id) {
  return document.getElementById(id);
}

export {
  app, DEFAULT_HUE, OWN_DECK, slug, loadLanguage, stateOf, counts, startLevel, newLeftToday,
  loadPath, stepHref, esc, onLeave, leavePage, render, go, toast, setActiveTab, setTheme,
  langAttrs, pct, plural, banner, interleave, pageHead, progressBar, exampleHtml, tipsHtml,
  ownDeck, $id,
};
