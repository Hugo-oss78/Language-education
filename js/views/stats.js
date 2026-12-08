import { LANGUAGES } from '../../data/languages.js';
import { flag, icon } from '../icons.js';
import { isNew } from '../srs.js';
import { accuracy, store, streak, today } from '../storage.js';
import {
  banner, esc, interleave, loadLanguage, pageHead, plural, render, setActiveTab, setTheme, stateOf,
} from '../ui/core.js';

// ---------- Statistiques ----------

async function viewStats() {
  setActiveTab('stats');
  setTheme('#82b8db');
  const now = new Date();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push({ date: d, n: store.history[today(d)]?.reviews || 0 });
  }
  const totalReviews = Object.values(store.history).reduce((s, d) => s + d.reviews, 0);
  const acc = accuracy(30);

  const langs = await Promise.all(LANGUAGES.map(async (l) => {
    const { decks } = await loadLanguage(l.code);
    const cards = decks.flatMap((d) => d.cards);
    const stages = { neuf: 0, apprentissage: 0, jeune: 0, maitrise: 0 };
    for (const c of cards) {
      const s = stateOf(c);
      if (isNew(s)) stages.neuf++;
      else if (s.interval < 7) stages.apprentissage++;
      else if (s.interval < 21) stages.jeune++;
      else stages.maitrise++;
    }
    return { l, cards, stages };
  }));
  const seen = langs.reduce((s, x) => s + x.cards.length - x.stages.neuf, 0);
  const mature = langs.reduce((s, x) => s + x.stages.maitrise, 0);

  // Prévision : cartes à revoir sur les 7 prochains jours (le 1er jour inclut le retard).
  const forecast = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    d.setHours(23, 59, 59, 999);
    return { date: d, n: 0 };
  });
  for (const { cards } of langs) {
    for (const c of cards) {
      const s = stateOf(c);
      if (isNew(s)) continue;
      const slot = forecast.find((f) => s.due <= f.date.getTime());
      if (slot) slot.n++;
    }
  }

  const bars = (list, labelFn, tipFn) => {
    const max = Math.max(1, ...list.map((d) => d.n));
    return `<div class="bars">${list.map((d) => `
      <div class="bar-col" tabindex="0" data-tip="${esc(tipFn(d))}">
        <span class="bar-val">${d.n || ''}</span>
        <span class="bar" style="height:${(d.n / max) * 100}%"></span>
        <span class="bar-label">${labelFn(d)}</span>
      </div>`).join('')}</div>`;
  };
  const STAGES = [['maitrise', 'Maîtrisés'], ['jeune', 'Bien partis'], ['apprentissage', 'En apprentissage'], ['neuf', 'Pas encore vus']];
  const weekday = (d) => d.date.toLocaleDateString('fr-FR', { weekday: 'narrow' });

  render(`
    ${banner(interleave(LANGUAGES.map((l) => l.code), [{ icon: 'chart', hue: '#82b8db' }, { icon: 'flame', hue: '#f09a6a' }, { icon: 'target', hue: '#f4c76b' }]))}
    ${pageHead({ eyebrow: 'Carnet de bord', mark: icon('chart'), title: 'Statistiques', lede: 'Ce que tu as déjà parcouru.' })}
    <section class="tiles">
      <div class="tile glass" style="--rim:var(--gold)"><span class="tile-value glow-gold">${streak()}</span><span class="tile-label">${streak() > 1 ? 'jours' : 'jour'} d’affilée</span></div>
      <div class="tile glass"><span class="tile-value">${seen}</span><span class="tile-label">${seen > 1 ? 'mots vus' : 'mot vu'}</span></div>
      <div class="tile glass"><span class="tile-value">${mature}</span><span class="tile-label">${mature > 1 ? 'maîtrisés' : 'maîtrisé'}</span></div>
      <div class="tile glass"><span class="tile-value">${acc === null ? '—' : `${Math.round(acc * 100)}<small>%</small>`}</span><span class="tile-label">réussite (30 j)</span></div>
    </section>

    <h2 class="section-title">Activité · 14 derniers jours</h2>
    <figure class="chart glass" aria-label="Révisions par jour sur 14 jours">
      ${bars(days, weekday, (d) => `${d.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} : ${plural(d.n, 'révision')}`)}
      <figcaption class="muted small">${plural(totalReviews, 'révision')} au total.</figcaption>
    </figure>

    <h2 class="section-title">À revoir · 7 prochains jours</h2>
    <figure class="chart glass forecast" aria-label="Cartes à revoir sur les 7 prochains jours">
      ${bars(forecast, weekday, (d) => `${d.date.toLocaleDateString('fr-FR', { weekday: 'long' })} : ${plural(d.n, 'carte')}`)}
      <figcaption class="muted small">Le premier jour inclut les cartes déjà en retard.</figcaption>
    </figure>

    <h2 class="section-title">Progression par langue</h2>
    <div class="legend">${STAGES.map(([k, l]) => `<span><i class="sw ${k}"></i>${l}</span>`).join('')}</div>
    <section class="stage-list">
      ${langs.map(({ l, cards, stages }) => `
        <div class="stage-row glass" style="--rim:${l.hue}">
          <div class="stage-head"><span class="lang-flag sm">${flag(l.code)}</span><strong>${l.name}</strong><span class="muted small">${cards.length - stages.neuf}/${cards.length} vus</span></div>
          <div class="stack" role="img" aria-label="${STAGES.map(([k, lab]) => `${lab} : ${stages[k]}`).join(', ')}">
            ${STAGES.map(([k, lab]) => (stages[k] ? `<span class="seg ${k}" style="flex:${stages[k]}" title="${lab} : ${stages[k]}"></span>` : '')).join('')}
          </div>
        </div>`).join('')}
    </section>
    <table class="stats-table glass">
      <thead><tr><th>Langue</th>${STAGES.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead>
      <tbody>${langs.map(({ l, stages }) => `<tr><td>${l.name}</td>${STAGES.map(([k]) => `<td>${stages[k]}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <p class="muted small">« Maîtrisé » : la carte ne revient plus qu’une fois toutes les 3 semaines, ou moins souvent.</p>
  `);
}

export {
  viewStats,
};
