import { getLanguage } from '../../data/languages.js';
import { icon } from '../icons.js';
import { LEVEL_NAMES } from '../path.js';
import { levelQuestions, nextAfter, PER_LEVEL, placementLevels } from '../placement.js';
import { save, store, today } from '../storage.js';
import {
  $id, app, esc, go, langAttrs, loadLanguage, onLeave, pageHead, render, setActiveTab, setTheme,
  toast,
} from '../ui/core.js';
import { bindSpeak, speakBtn } from '../ui/speech.js';

// ---------- Test de niveau ----------

async function viewPlacement(code) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  setTheme(lang.hue);
  const { decks } = await loadLanguage(code);
  const levels = placementLevels(decks);
  const results = [];
  let questions = [];
  let qi = 0;
  let right = 0;
  let timer = null;
  onLeave(() => clearTimeout(timer));
  const lv = (l) => `${l} · ${LEVEL_NAMES[l]}`;

  const intro = () => render(`
    ${pageHead({
      back: { href: `#/lang/${code}`, label: lang.name },
      eyebrow: 'Test de niveau',
      mark: icon('compass'),
      title: 'Où commencer ?',
      lede: `Quelques mots de ${lang.name.toLowerCase()} par niveau (${levels.join(', ')}). On s’arrête dès qu’un niveau est trop difficile : environ 3 minutes.`,
    })}
    <section class="glass placement-intro">
      <p>${icon('lightbulb')} Réponds <b>« Je ne sais pas »</b> plutôt que de deviner : le résultat sera plus juste.</p>
      <p class="muted small">C’est une estimation à partir du vocabulaire de Lingua, pas un test officiel. Tu pourras le refaire ou changer de point de départ quand tu veux.</p>
      <button class="btn primary full" id="go">${icon('compass')} Commencer</button>
    </section>`);

  const startLevelBlock = (level) => {
    questions = levelQuestions(decks, level);
    qi = 0;
    right = 0;
    ask();
  };

  const ask = () => {
    const q = questions[qi];
    render(`
      <header class="session-head">
        <a class="icon-btn ghost" href="#/lang/${code}" aria-label="Quitter le test">${icon('x')}</a>
        <div class="progress wide" role="progressbar" aria-label="Progression"><span style="width:${Math.round((qi / PER_LEVEL) * 100)}%"></span></div>
        <span class="counter">${qi + 1}/${PER_LEVEL}</span>
      </header>
      <p class="kind-chip"><span>Niveau ${lv(q.level)}</span><span class="sep">·</span><span class="muted">Test de niveau</span></p>
      <section class="card glass placement-q">
        <p class="muted">${q.prompt}</p>
        <p class="placement-word" ${q.toFr ? langAttrs(lang) : ''}>${esc(q.shown)} ${q.toFr ? speakBtn(q.shown) : ''}</p>
        ${q.translit ? `<p class="translit">${esc(q.translit)}</p>` : ''}
        <div class="choices">${q.options.map((o, i) => `<button type="button" class="choice" data-i="${i}">
          <kbd>${i + 1}</kbd><span ${q.toFr ? '' : langAttrs(lang)}>${esc(o)}</span>${q.optionTranslit?.[i] ? `<small class="translit">${esc(q.optionTranslit[i])}</small>` : ''}</button>`).join('')}</div>
        <button type="button" class="btn full placement-skip" id="dunno">Je ne sais pas</button>
      </section>`);
    bindSpeak(app, code);
    const answer = (i) => {
      app.querySelectorAll('.choice, #dunno').forEach((b) => { b.disabled = true; });
      const ok = i === q.answer;
      if (ok) right++;
      app.querySelectorAll('.choice').forEach((b, j) => {
        if (j === q.answer) b.classList.add('right');
        else if (j === i) b.classList.add('wrong');
      });
      timer = setTimeout(() => {
        qi++;
        if (qi < questions.length) return ask();
        results.push({ level: q.level, correct: right, total: questions.length });
        const step = nextAfter(levels, results);
        if (step.done) return finish(step);
        between(q.level, step.next);
      }, ok ? 500 : 1100);
    };
    app.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.i))));
    $id('dunno').addEventListener('click', () => answer(-1));
  };

  const between = (passed, next) => {
    render(`
      <section class="empty">
        <span class="orb big" style="--hue:#9fd68b">${icon('check')}</span>
        <h1>${passed} validé</h1>
        <p class="lede">${right}/${PER_LEVEL} bonnes réponses. On passe au niveau <b>${lv(next)}</b>.</p>
        <button class="btn primary full" id="next">Continuer ${icon('arrow')}</button>
        <button class="btn full" id="stop">M’arrêter là : commencer au niveau ${next}</button>
      </section>`);
    $id('next').addEventListener('click', () => startLevelBlock(next));
    $id('stop').addEventListener('click', () => finish({ done: true, start: next, passedAll: false }));
  };

  const finish = ({ start, passedAll }) => {
    const beginner = start === levels[0] && !passedAll;
    render(`
      ${pageHead({
        back: { href: `#/lang/${code}`, label: lang.name },
        eyebrow: 'Test de niveau',
        mark: icon('compass'),
        title: `Point de départ : ${start}`,
        lede: `<b class="glow">${LEVEL_NAMES[start]}</b>`,
      })}
      <section class="glass placement-result">
        <ul class="placement-levels">${results.map((r) => `<li><span>${lv(r.level)}</span><b class="${r.correct >= 4 ? 'gold' : 'muted'}">${r.correct}/${r.total}</b></li>`).join('')}</ul>
        <p>${beginner
          ? 'Tu commences au début du parcours : c’est parfait pour débuter, chaque mot est expliqué et traduit.'
          : passedAll
            ? `Tu connais déjà bien le vocabulaire jusqu’au niveau ${start}. Commence par ce niveau et vise les dialogues et les tournures.${code === 'en' ? ' Pour te situer plus finement, essaie le <a href="#/toeic">TOEIC blanc</a>.' : ''}`
            : `Les niveaux précédents semblent acquis : ton parcours et tes nouveaux mots commencent au niveau ${start}. Les unités d’avant restent ouvertes si tu veux réviser.`}</p>
        <p class="muted small">Estimation à partir de ${results.length * PER_LEVEL} mots, pas un test officiel.</p>
        <button class="btn primary full" id="save">${icon('arrow')} Commencer au niveau ${start}</button>
        ${beginner ? '' : `<button class="btn full" id="from-start">Commencer plutôt au tout début (${levels[0]})</button>`}
      </section>`);
    const choose = (level) => {
      store.placement[code] = { level, at: today() };
      save();
      toast(`Point de départ : ${level}`);
      go(`#/path/${code}`);
    };
    $id('save').addEventListener('click', () => choose(start));
    $id('from-start')?.addEventListener('click', () => choose(levels[0]));
  };

  intro();
  $id('go').addEventListener('click', () => startLevelBlock(levels[0]));
}

export {
  viewPlacement,
};
