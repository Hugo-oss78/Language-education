import { getLanguage } from '../../data/languages.js';
import { flag, icon } from '../icons.js';
import { LEVEL_NAMES, LEVELS, nextStep, pathProgress } from '../path.js';
import { unitsFrom } from '../placement.js';
import { isNew, isStuck } from '../srs.js';
import { save, store } from '../storage.js';
import { parseCsv, rowsToCards } from '../text.js';
import { loadStories } from './read.js';
import {
  app, banner, counts, esc, go, interleave, loadLanguage, loadPath, newLeftToday, OWN_DECK,
  pageHead, pct, plural, progressBar, render, setActiveTab, setTheme, startLevel, stateOf,
  stepHref, toast,
} from '../ui/core.js';

// ---------- Page d'une langue ----------

async function viewLanguage(code) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  setTheme(lang.hue);
  const { decks, dialogues } = await loadLanguage(code);
  const stories = await loadStories(code);
  const stuckCount = decks.flatMap((d) => d.cards).filter((c) => isStuck(stateOf(c))).length;
  const all = counts(decks.flatMap((d) => d.cards));
  // Mots choisis (ajoutés ou mis en avant) : en plus du quota quotidien.
  const chosen = decks.flatMap((d) => d.cards).filter((c) => (c.deckId === OWN_DECK || store.boosted[c.id]) && isNew(stateOf(c))).length;
  const newToday = Math.min(newLeftToday(code), all.fresh - chosen) + Math.min(chosen, 20);
  const path = await loadPath(code);
  const upNext = nextStep(unitsFrom(path.units, startLevel(code)), path.statusOf);
  const prog = pathProgress(path.units, path.statusOf);
  const placed = store.placement[code];
  const scriptDecks = decks.filter((d) => d.type === 'script');
  const byLevel = LEVELS
    .map((lv) => ({ lv, decks: decks.filter((d) => d.level === lv && d.type !== 'script' && d.id !== OWN_DECK) }))
    .filter((g) => g.decks.length);
  const unit = (d) => (d.type === 'script' ? 'Lettres' : d.type === 'sentences' ? 'Phrases' : 'Mots');
  const deckTile = (d) => {
    const c = counts(d.cards);
    return `
      <article class="deck glass" style="--rim:${d.hue};--hue:${d.hue}">
        <a class="deck-hit" href="#/session/${code}/${d.id}">
          <span class="orb big">${icon(d.icon)}</span>
          ${d.type === 'sentences' ? '<span class="tag">Phrases</span>' : ''}
          <strong>${esc(d.title)}</strong>
          <span class="desc">${esc(d.description || '')}</span>
        </a>
        ${progressBar(pct(c.seen, c.total), 'Cartes vues')}
        <span class="meta">${c.seen}/${c.total}${c.due ? ` · <b class="due-text">${c.due} à revoir</b>` : ''}</span>
        <span class="deck-links">
          <a href="#/browse/${code}/${d.id}">${icon('eye')} ${unit(d)}</a>
          <a href="#/quiz/${code}/${d.id}">${icon('target')} Quiz</a>
          ${d.custom ? `<button class="link" data-delete="${d.id}" aria-label="Supprimer ce paquet">${icon('x')}</button>` : ''}
        </span>
      </article>`;
  };

  render(`
    ${banner(interleave([code], decks.slice(0, 6).map((d) => ({ icon: d.icon, hue: d.hue }))))}
    ${pageHead({
      back: { href: '#/', label: 'Langues' },
      eyebrow: lang.native,
      mark: flag(code),
      title: lang.name,
      lede: `<b class="glow">${all.seen}</b> ${all.seen > 1 ? 'mots vus' : 'mot vu'} sur ${all.total} · <b class="glow">${all.mature}</b> ${all.mature > 1 ? 'maîtrisés' : 'maîtrisé'}`,
    })}
    ${lang.note ? `<p class="notice">${icon('lightbulb')} <span>${esc(lang.note)}</span></p>` : ''}
    <a class="cta ${all.due + newToday ? '' : 'idle'}" href="#/session/${code}/all">
      <span>
        <strong>${all.due + newToday ? 'Séance du jour' : 'Réviser quand même'}</strong>
        <span>${all.due} à revoir · ${plural(newToday, 'nouveau mot', 'nouveaux mots')}</span>
      </span>
      ${icon('arrow')}
    </a>
    ${placed ? '' : `
      <a class="add-word glass placement-card" href="#/placement/${code}" style="--rim:#9fd68b">
        <span class="orb" style="--hue:#9fd68b">${icon('compass')}</span>
        <span class="hero-body"><strong>Test de niveau</strong><span class="muted small">Débutant ou déjà quelques bases ? 3 minutes pour trouver ton point de départ.</span></span>
        ${icon('arrow')}
      </a>`}
    <section class="path-card glass" style="--rim:var(--gold)">
      <div class="path-card-head">
        <span class="kicker">Mon parcours</span>
        <span class="muted small">${prog.done}/${prog.total} étapes</span>
      </div>
      ${placed ? `<p class="muted small placement-line">Point de départ : <b class="gold">${placed.level}</b> (${LEVEL_NAMES[placed.level]}) · <a href="#/placement/${code}">refaire le test</a></p>` : ''}
      ${progressBar(pct(prog.done, prog.total), 'Progression du parcours')}
      ${upNext ? `
        <a class="path-next" href="${stepHref(code, upNext.step)}" style="--hue:${path.info(upNext.step).hue}">
          <span class="orb">${icon(path.info(upNext.step).icon)}</span>
          <span class="hero-body">
            <span class="muted small">Unité ${upNext.unit.number} · ${esc(upNext.unit.title)}</span>
            <strong>${esc(path.info(upNext.step).title)}</strong>
          </span>
          <span class="hero-go">${icon('arrow')}</span>
        </a>` : `<p class="saved">${icon('trophy')} Parcours terminé ! Continue les révisions pour tout garder en mémoire.</p>`}
      <a class="path-all" href="#/path/${code}">Voir tout le parcours ${icon('arrow')}</a>
    </section>
    <div class="quick-row">
      <a class="chip-btn glass" href="#/quiz/${code}/all">${icon('target')} Quiz éclair</a>
      <a class="chip-btn glass" href="#/session/${code}/all?mode=flash">${icon('cards')} Cartes seules</a>
      <a class="chip-btn glass" href="#/session/${code}/all?mode=write">${icon('pen')} Séance écriture</a>
      ${stuckCount ? `<a class="chip-btn glass" href="#/session/${code}/all?mode=stuck" id="stuck-link">${icon('target')} Mots qui coincent <span class="badge due">${stuckCount}</span></a>` : ''}
    </div>
    ${code === 'en' ? `
      <a class="add-word glass" href="#/toeic" style="--rim:#7fb6d9">
        <span class="orb" style="--hue:#7fb6d9">${icon('trophy')}</span>
        <span class="hero-body"><strong>TOEIC blanc</strong><span class="muted small">Le format du TOEIC, un score estimé et ton niveau (CECRL)</span></span>
        ${icon('arrow')}
      </a>` : ''}
    <a class="add-word glass" href="#/add/${code}" style="--rim:var(--gold)">
      <span class="orb" style="--hue:var(--gold)">${icon('plus')}</span>
      <span class="hero-body"><strong>Ajouter un mot</strong><span class="muted small">Un mot découvert ? Il rejoint tes mots du jour.</span></span>
      ${icon('arrow')}
    </a>
    ${decks.some((d) => d.id === OWN_DECK) ? `
      <h2 class="section-title level-title"><span class="level alt">${icon('pen')}</span> Mes mots</h2>
      <section class="deck-grid">${deckTile(decks.find((d) => d.id === OWN_DECK))}</section>` : ''}
    ${scriptDecks.length ? `
      <h2 class="section-title level-title"><span class="level">ABC</span> Alphabet</h2>
      <section class="deck-grid">${scriptDecks.map(deckTile).join('')}</section>` : ''}
    <h2 class="section-title level-title"><span class="level alt">${icon('headphones')}</span> Lire & écouter</h2>
    <a class="add-word glass" href="#/read/${code}" id="read-link" style="--rim:${lang.hue}">
      <span class="orb" style="--hue:${lang.hue}">${icon('book')}</span>
      <span class="hero-body"><strong>Histoires et dialogues</strong><span class="muted small">${[stories.length ? plural(stories.length, 'histoire') : '', plural(dialogues.length, 'dialogue')].filter(Boolean).join(' · ')} · lire, écouter, comprendre</span></span>
      ${icon('arrow')}
    </a>
    ${byLevel.map(({ lv, decks: list }) => `
      <h2 class="section-title level-title"><span class="level">${lv}</span> ${LEVEL_NAMES[lv] || ''}</h2>
      <section class="deck-grid">${list.map(deckTile).join('')}</section>`).join('')}
    <details class="import glass">
      <summary>${icon('plus')} Créer mon propre paquet (CSV)</summary>
      <p class="muted small">Une ligne par carte : <code>français ; ${lang.name.toLowerCase()} ; exemple ; note</code>.
      Les deux dernières colonnes sont facultatives. Sépare les réponses possibles par « / ».</p>
      <form id="import-form">
        <label>Nom du paquet <input name="title" required maxlength="60" placeholder="Ex. : Mon voyage"></label>
        <label>Cartes <textarea name="csv" rows="6" placeholder="la gare ; …"></textarea></label>
        <label>… ou un fichier <input type="file" name="file" accept=".csv,.tsv,.txt,text/csv"></label>
        <button class="btn primary" type="submit">Ajouter le paquet</button>
      </form>
    </details>
  `);

  app.querySelectorAll('[data-delete]').forEach((btn) => btn.addEventListener('click', () => {
    const deck = decks.find((d) => d.id === btn.dataset.delete);
    if (!confirm(`Supprimer le paquet « ${deck.title} » et sa progression ?`)) return;
    store.customDecks[code] = store.customDecks[code].filter((d) => d.id !== deck.id);
    deck.cards.forEach((c) => delete store.progress[c.id]);
    save();
    viewLanguage(code);
  }));

  app.querySelector('#import-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const file = form.file.files[0];
    const text = file ? await file.text() : form.csv.value;
    const cards = rowsToCards(parseCsv(text));
    if (!cards.length) return toast('Aucune carte trouvée : il faut au moins deux colonnes.');
    (store.customDecks[code] ||= []).push({
      id: `perso-${Date.now().toString(36)}`, title: form.title.value.trim(), icon: 'pen', level: 'B1',
      description: plural(cards.length, 'carte perso', 'cartes perso'), cards,
    });
    save();
    toast(plural(cards.length, 'carte ajoutée', 'cartes ajoutées'));
    viewLanguage(code);
  });
}

export {
  viewLanguage,
};
