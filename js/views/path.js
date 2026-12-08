import { getLanguage } from '../../data/languages.js';
import { flag, icon } from '../icons.js';
import { LEVELS, nextStep, pathProgress } from '../path.js';
import { unitsFrom } from '../placement.js';
import {
  app, banner, esc, go, interleave, loadPath, pageHead, plural, render, setActiveTab, setTheme,
  startLevel, stepHref,
} from '../ui/core.js';

// ---------- Vue du parcours ----------

async function viewPath(code) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  setTheme(lang.hue);
  const { units, statusOf, info, deckById } = await loadPath(code);
  const start = startLevel(code);
  const upNext = nextStep(unitsFrom(units, start), statusOf);
  const before = (u) => start && u.id !== 'alphabet' && LEVELS.indexOf(u.level) < LEVELS.indexOf(start);
  const prog = pathProgress(units, statusOf);
  let n = 0;

  render(`
    ${banner(interleave([code], [{ icon: 'compass', hue: '#f4c76b' }, { icon: 'star', hue: '#f4c76b' }, { icon: 'trophy', hue: '#f4c76b' }]), { compact: true })}
    ${pageHead({
      back: { href: `#/lang/${code}`, label: lang.name },
      eyebrow: 'Mon parcours',
      mark: flag(code),
      title: lang.name,
      lede: `<b class="glow">${prog.done}</b> ${prog.done > 1 ? 'étapes validées' : 'étape validée'} sur ${prog.total}`,
    })}
    <p class="muted small">Chaque thème est validé quand toutes ses cartes ont été apprises ; chaque dialogue, avec au moins 2 bonnes réponses sur 3.
    Les étapes restent ouvertes : tu peux avancer dans l’ordre ou piocher.</p>
    ${units.map((u) => {
      const doneCount = u.steps.filter((s) => statusOf(s).done).length;
      const unitDecks = u.steps.filter((s) => s.type === 'deck').map((s) => s.id);
      return `
      <section class="unit ${before(u) ? 'before-start' : ''}">
        <header class="unit-head">
          <span class="level">${u.id === 'alphabet' ? 'ABC' : u.level}</span>
          <span class="unit-title"><span class="muted small">Unité ${u.number}${before(u) ? ' · avant ton point de départ' : ''}</span><strong>${esc(u.title)}</strong></span>
          <span class="muted small">${doneCount}/${u.steps.length}</span>
        </header>
        <ol class="trail">
          ${u.steps.map((step) => {
            const st = statusOf(step);
            const inf = info(step);
            const current = upNext && upNext.step === step;
            const side = n++ % 2 ? 'right' : 'left';
            const state = st.done ? 'done' : current ? 'current' : st.progress > 0 ? 'started' : 'todo';
            return `
            <li class="stop ${state} ${side}" style="--hue:${inf.hue};--p:${Math.round(st.progress * 100)}">
              <a href="${stepHref(code, step)}" class="stop-link">
                <span class="stop-node">
                  <span class="ring-progress"></span>
                  <span class="orb">${icon(st.done ? (st.mastered ? 'star' : 'check') : inf.icon)}</span>
                </span>
                <span class="stop-text">
                  <span class="muted small">${inf.kind}${step.type === 'deck' ? ` · ${plural(deckById[step.id].cards.length, 'carte')}` : ''}</span>
                  <strong>${esc(inf.title)}</strong>
                  ${current ? `<span class="go-badge">${st.progress > 0 ? 'Continuer' : 'Commencer'} ${icon('arrow')}</span>` : ''}
                </span>
              </a>
            </li>`;
          }).join('')}
        </ol>
        ${unitDecks.length > 1 ? `<a class="chip-btn glass unit-quiz" href="#/quiz/${code}/${unitDecks.join('+')}">${icon('target')} Quiz de l’unité ${u.number}</a>` : ''}
      </section>`;
    }).join('')}
  `);
  app.querySelector('.stop.current')?.scrollIntoView({ block: 'center' });
}

export {
  viewPath,
};
