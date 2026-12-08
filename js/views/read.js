import { getLanguage } from '../../data/languages.js';
import { bare, shuffle } from '../exercises.js';
import { icon } from '../icons.js';
import { LEVELS } from '../path.js';
import { logReview, save, store, today } from '../storage.js';
import { normalize } from '../text.js';
import {
  $id, app, banner, esc, go, interleave, langAttrs, loadLanguage, onLeave, ownDeck, pageHead,
  pct, plural, render, setActiveTab, setTheme, toast,
} from '../ui/core.js';
import { bindSpeak, speakBtn, speakSequence } from '../ui/speech.js';

// ---------- Lire & écouter : histoires graduées et dialogues ----------

let storiesCache = null;
async function loadStories(code) {
  if (!storiesCache) storiesCache = (await import('../../data/stories.js')).default;
  return storiesCache[code] || [];
}

const byLevel = (a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level);

function scoreBadge(result) {
  if (!result) return '<span class="badge">Nouveau</span>';
  return `<span class="badge ${result.best === 100 ? 'due' : ''}">${result.best}%</span>`;
}

async function viewRead(code) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  const { dialogues } = await loadLanguage(code);
  const stories = await loadStories(code);
  setTheme(lang.hue);
  const card = (href, item, sub, result) => `
    <a class="dialogue-card glass" href="${href}" style="--rim:${item.hue};--hue:${item.hue}">
      <span class="orb">${icon(item.icon)}</span>
      <span class="hero-body"><strong>${esc(item.title)}</strong><span class="muted small">${item.level} · ${esc(sub)}</span></span>
      ${scoreBadge(result)}
    </a>`;
  render(`
    ${banner(interleave([code], [{ icon: 'book', hue: lang.hue }, { icon: 'headphones', hue: lang.hue }]), { compact: true })}
    ${pageHead({
      back: { href: `#/lang/${code}`, label: lang.name },
      eyebrow: 'Lire & écouter',
      mark: icon('book'),
      title: `Histoires et dialogues`,
      lede: 'Lis et écoute des textes à ton niveau, puis vérifie que tu as compris. Touche une phrase pour l’entendre.',
    })}
    <h2 class="section-title level-title"><span class="level alt">${icon('book')}</span> Histoires</h2>
    ${stories.length ? `<section class="dialogue-list" id="stories">
      ${[...stories].sort(byLevel).map((s) => card(`#/story/${code}/${s.id}`, s, s.summary, store.stories[`${code}:${s.id}`])).join('')}
    </section>` : '<p class="muted small">Pas encore d’histoire dans cette langue : les dialogues ci-dessous sont là pour lire et écouter.</p>'}
    <h2 class="section-title level-title"><span class="level alt">${icon('chat')}</span> Dialogues</h2>
    <section class="dialogue-list" id="dialogues">
      ${[...dialogues].sort(byLevel).map((d) => card(`#/dialogue/${code}/${d.id}`, d, d.context, store.dialogues[`${code}:${d.id}`])).join('')}
    </section>
  `);
}

async function viewStory(code, id) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  const stories = await loadStories(code);
  const s = stories.find((x) => x.id === id);
  if (!s) return go(`#/read/${code}`);
  setTheme(s.hue);
  const sentences = s.paragraphs.flat();
  let k = 0;
  const own = () => (ownDeck(code)?.cards || []).map((c) => normalize(c.term));

  render(`
    ${banner(interleave([code], [{ icon: s.icon, hue: s.hue }, { icon: 'book', hue: s.hue }]), { compact: true })}
    ${pageHead({
      back: { href: `#/read/${code}`, label: 'Lire & écouter' },
      eyebrow: `${s.level} · Histoire`,
      mark: icon(s.icon),
      title: esc(s.title),
      lede: esc(s.summary),
    })}
    <div class="quick-row">
      <button type="button" class="chip-btn glass" id="play-all">${icon('speaker')} <span>Tout écouter</span></button>
      <button type="button" class="chip-btn glass" id="toggle-fr" aria-pressed="false">${icon('eye')} Traduction</button>
    </div>
    <article class="story glass" id="story">
      ${s.paragraphs.map((par) => `
        <div class="story-par">
          <p ${langAttrs(lang)}>${par.map((line) => `<span class="sent" data-k="${k++}" role="button" tabindex="0">${esc(line.t)}</span>`).join(' ')}</p>
          <p class="par-fr">${par.map((line) => esc(line.fr)).join(' ')}</p>
        </div>`).join('')}
    </article>
    <h2 class="section-title">Mots utiles</h2>
    <ul class="glossary glass">
      ${s.glossary.map((g, i) => `
        <li>
          <span class="g-term" ${langAttrs(lang)}>${esc(g.term)}</span>
          <span class="g-fr muted">${esc(g.fr)}</span>
          ${speakBtn(g.term, 'small')}
          <button type="button" class="icon-btn small add-g" data-g="${i}" aria-label="Ajouter à mes mots">${icon(own().includes(normalize(g.term)) ? 'check' : 'plus')}</button>
        </li>`).join('')}
    </ul>
    <h2 class="section-title">Compréhension</h2>
    <section id="story-quiz" class="dia-quiz"></section>
  `);
  bindSpeak(app, code);

  const story = $id('story');
  $id('toggle-fr').addEventListener('click', (e) => {
    const on = story.classList.toggle('show-fr');
    e.currentTarget.setAttribute('aria-pressed', String(on));
  });

  const highlight = (i) => story.querySelectorAll('.sent').forEach((el) => el.classList.toggle('speaking', Number(el.dataset.k) === i));
  let stopPlaying = null;
  const stop = () => { stopPlaying?.(); stopPlaying = null; };
  const playFrom = (start, only = false) => {
    stop();
    const list = only ? [sentences[start]] : sentences.slice(start);
    const playBtn = $id('play-all');
    if (!only) playBtn.querySelector('span').textContent = 'Arrêter';
    stopPlaying = speakSequence(list.map((l) => l.t), code, (i) => {
      highlight(i < 0 ? -1 : start + i);
      if (i === -1) { stopPlaying = null; playBtn.querySelector('span').textContent = 'Tout écouter'; }
    });
  };
  $id('play-all').addEventListener('click', () => (stopPlaying ? stop() : playFrom(0)));
  story.addEventListener('click', (e) => {
    const el = e.target.closest('.sent');
    if (el) playFrom(Number(el.dataset.k), true);
  });
  story.addEventListener('keydown', (e) => {
    const el = e.target.closest('.sent');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); playFrom(Number(el.dataset.k), true); }
  });
  onLeave(stop);

  // Ajouter un mot du lexique à « Mes mots » (il sera proposé dans les prochaines séances).
  app.querySelectorAll('.add-g').forEach((b) => b.addEventListener('click', () => {
    const g = s.glossary[Number(b.dataset.g)];
    if (own().includes(normalize(g.term))) return;
    // Phrase du texte qui contient le mot (sans son article : « el cocinero » → « cocinero »).
    const needle = normalize(bare(g.term));
    const example = needle && sentences.find((l) => normalize(l.t).includes(needle));
    ownDeck(code, true).cards.push({
      key: `s${Date.now().toString(36)}`,
      fr: g.fr,
      term: g.term,
      ...(example ? { example: example.t, exampleFr: example.fr } : {}),
      note: `Vu dans l’histoire « ${s.title} »`,
      added: today(),
    });
    save();
    b.innerHTML = icon('check');
    b.setAttribute('aria-label', 'Déjà dans mes mots');
    toast(`« ${g.term} » ajouté à Mes mots`);
  }));

  // Questions de compréhension, une par une.
  const quizEl = $id('story-quiz');
  let qi = 0;
  let right = 0;
  const ask = () => {
    if (qi >= s.questions.length) {
      const score = pct(right, s.questions.length);
      const key = `${code}:${s.id}`;
      store.stories[key] = { best: Math.max(store.stories[key]?.best || 0, score), at: today() };
      save();
      quizEl.innerHTML = `
        <div class="glass dia-score" style="--rim:var(--gold)">
          <p class="score glow-gold">${score}<small>%</small></p>
          <p class="muted">${plural(right, 'bonne réponse', 'bonnes réponses')} sur ${s.questions.length}</p>
          <div class="btn-row center">
            <button type="button" class="btn" id="story-again">Recommencer</button>
            <a class="btn primary" href="#/read/${code}">Autres textes ${icon('arrow')}</a>
          </div>
        </div>`;
      $id('story-again').addEventListener('click', () => { qi = 0; right = 0; ask(); });
      return;
    }
    const q = s.questions[qi];
    const options = shuffle(q.options.map((text, i) => ({ text, ok: i === q.answer })));
    quizEl.innerHTML = `
      <div class="glass dia-q">
        <p class="muted small">Question ${qi + 1}/${s.questions.length}</p>
        <p class="q">${esc(q.q)}</p>
        <div class="choices">${options.map((o, i) => `<button type="button" class="choice" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o.text)}</span></button>`).join('')}</div>
      </div>`;
    quizEl.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
      const chosen = options[Number(b.dataset.i)];
      quizEl.querySelectorAll('.choice').forEach((x, j) => {
        x.disabled = true;
        if (options[j].ok) x.classList.add('right');
        else if (x === b) x.classList.add('wrong');
      });
      if (chosen.ok) right++;
      logReview(false, chosen.ok, code);
      save();
      qi++;
      setTimeout(ask, 900);
    }));
  };
  ask();
}

export {
  viewRead, viewStory, loadStories,
};
