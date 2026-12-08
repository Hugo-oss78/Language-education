import { getLanguage } from '../../data/languages.js';
import { shuffle } from '../exercises.js';
import { icon } from '../icons.js';
import { DIALOGUE_PASS, stepAfter } from '../path.js';
import { logReview, save, store, today } from '../storage.js';
import {
  $id, app, banner, esc, go, interleave, langAttrs, loadLanguage, loadPath, onLeave, pageHead,
  pct, plural, render, setActiveTab, setTheme, stepHref,
} from '../ui/core.js';
import { bindSpeak, speakBtn, speakSequence } from '../ui/speech.js';

// ---------- Dialogues : lire, écouter, comprendre ----------

async function viewDialogue(code, id) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  const { dialogues } = await loadLanguage(code);
  const d = dialogues.find((x) => x.id === id);
  if (!d) return go(`#/lang/${code}`);
  setTheme(d.hue);
  const firstSpeaker = d.lines[0].who;

  render(`
    ${banner(interleave([code], [{ icon: d.icon, hue: d.hue }, { icon: 'headphones', hue: d.hue }]), { compact: true })}
    ${pageHead({
      back: { href: `#/lang/${code}`, label: lang.name },
      eyebrow: `${d.level} · Dialogue`,
      mark: icon(d.icon),
      title: esc(d.title),
      lede: esc(d.context),
    })}
    <div class="quick-row">
      <button type="button" class="chip-btn glass" id="play-all">${icon('speaker')} <span>Tout écouter</span></button>
      <button type="button" class="chip-btn glass" id="toggle-fr" aria-pressed="false">${icon('eye')} Traduction</button>
    </div>
    <div class="dialogue" id="dialogue">
      ${d.lines.map((l, i) => `
        <div class="bubble ${l.who === firstSpeaker ? 'left' : 'right'}" data-i="${i}">
          <span class="who">${esc(l.who)}</span>
          <p class="line" ${langAttrs(lang)}>${esc(l.text)} ${speakBtn(l.text, 'small')}</p>
          ${l.tr ? `<p class="translit">${esc(l.tr)}</p>` : ''}
          <p class="line-fr">${esc(l.fr)}</p>
        </div>`).join('')}
    </div>
    <p class="notice">${icon('mic')} <span><b>Shadowing :</b> écoute une réplique, puis répète-la à voix haute tout de suite après, en imitant le rythme. Rejoue le dialogue jusqu’à pouvoir le dire sans lire.</span></p>
    <h2 class="section-title">Compréhension</h2>
    <section id="dia-quiz" class="dia-quiz"></section>
  `);
  bindSpeak(app, code);

  const dlg = $id('dialogue');
  $id('toggle-fr').addEventListener('click', (e) => {
    const on = dlg.classList.toggle('show-fr');
    e.currentTarget.setAttribute('aria-pressed', String(on));
  });

  let stopPlaying = null;
  const playBtn = $id('play-all');
  playBtn.addEventListener('click', () => {
    if (stopPlaying) { stopPlaying(); return; }
    playBtn.querySelector('span').textContent = 'Arrêter';
    stopPlaying = speakSequence(d.lines.map((l) => l.text), code, (i) => {
      dlg.querySelectorAll('.bubble').forEach((b) => b.classList.toggle('speaking', Number(b.dataset.i) === i));
      if (i >= 0) dlg.querySelector(`[data-i="${i}"]`).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (i === -1) { stopPlaying = null; playBtn.querySelector('span').textContent = 'Tout écouter'; }
    });
  });
  onLeave(() => stopPlaying?.());

  // Questions, une par une, avec les propositions mélangées.
  const quizEl = $id('dia-quiz');
  let qi = 0;
  let right = 0;
  const ask = async () => {
    if (qi >= d.questions.length) {
      const score = pct(right, d.questions.length);
      const key = `${code}:${d.id}`;
      const prev = store.dialogues[key]?.best || 0;
      store.dialogues[key] = { best: Math.max(prev, score), at: today() };
      save();
      const path = await loadPath(code);
      const step = { type: 'dialogue', id: d.id };
      const after = path.statusOf(step).done ? stepAfter(path.units, step) : null;
      quizEl.innerHTML = `
        <div class="glass dia-score" style="--rim:var(--gold)">
          <p class="score glow-gold">${score}<small>%</small></p>
          <p class="muted">${plural(right, 'bonne réponse', 'bonnes réponses')} sur ${d.questions.length}</p>
          ${score >= DIALOGUE_PASS ? `<p class="saved">${icon('check')} Étape validée</p>` : `<p class="muted small">Il faut ${DIALOGUE_PASS} % pour valider l’étape : réécoute le dialogue et retente !</p>`}
          <div class="btn-row center">
            <button type="button" class="btn" id="dia-again">Recommencer</button>
            ${after ? `<a class="btn primary" href="${stepHref(code, after.step)}">Étape suivante ${icon('arrow')}</a>` : ''}
          </div>
        </div>`;
      $id('dia-again').addEventListener('click', () => { qi = 0; right = 0; ask(); });
      return;
    }
    const q = d.questions[qi];
    const options = shuffle(q.options.map((text, i) => ({ text, ok: i === q.answer })));
    quizEl.innerHTML = `
      <div class="glass dia-q">
        <p class="muted small">Question ${qi + 1}/${d.questions.length}</p>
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
  viewDialogue,
};
