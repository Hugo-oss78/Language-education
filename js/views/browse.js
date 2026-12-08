import { getLanguage } from '../../data/languages.js';
import { icon } from '../icons.js';
import { isMature, isNew } from '../srs.js';
import { save, store } from '../storage.js';
import {
  app, banner, esc, exampleHtml, go, interleave, langAttrs, loadLanguage, OWN_DECK, ownDeck,
  pageHead, plural, render, setActiveTab, setTheme, slug, stateOf, tipsHtml,
} from '../ui/core.js';
import { bindSpeak, speakBtn } from '../ui/speech.js';

// ---------- Liste des mots ----------



async function viewBrowse(code, deckId) {
  setActiveTab('home');
  const lang = getLanguage(code);
  const { decks } = await loadLanguage(code);
  const deck = decks.find((d) => d.id === deckId);
  if (!deck) return go(`#/lang/${code}`);
  setTheme(deck.hue);
  render(`
    ${banner(interleave([code], [{ icon: deck.icon, hue: deck.hue }]), { compact: true })}
    ${pageHead({
      back: { href: `#/lang/${code}`, label: lang.name },
      eyebrow: `${deck.level} · ${plural(deck.cards.length, deck.type === 'script' ? 'lettre' : deck.type === 'sentences' ? 'phrase' : 'mot')}`,
      mark: icon(deck.icon),
      title: esc(deck.title),
      lede: esc(deck.description || ''),
    })}
    ${tipsHtml(deck)}
    <ul class="word-list">
      ${deck.cards.map((c) => {
        const s = stateOf(c);
        const status = isNew(s) ? 'Nouveau' : isMature(s) ? 'Maîtrisé' : 'En cours';
        return `
        <li class="glass" style="--rim:${deck.hue}">
          <div class="word-top">
            <strong ${langAttrs(lang)}>${esc(c.term)}</strong>
            ${speakBtn(c.term, 'small')}
            <span class="chip ${slug(status)}">${status}</span>
          </div>
          ${c.translit ? `<span class="translit">${esc(c.translit)}</span>` : ''}
          <span class="word-fr">${esc(c.fr)}</span>
          ${exampleHtml(c, lang)}
          ${c.note ? `<span class="note">${icon('lightbulb')} ${esc(c.note)}</span>` : ''}
          ${deck.id === OWN_DECK ? `<button type="button" class="link small" data-remove="${esc(c.key)}">${icon('x')} Retirer ce mot</button>` : ''}
        </li>`;
      }).join('')}
    </ul>
  `);
  bindSpeak(app, code);
  app.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => {
    const own = ownDeck(code);
    const card = deck.cards.find((c) => c.key === b.dataset.remove);
    if (!card || !confirm(`Retirer « ${card.term} » de tes mots ?`)) return;
    own.cards = own.cards.filter((c) => c.key !== card.key);
    delete store.progress[card.id];
    if (!own.cards.length) store.customDecks[code] = store.customDecks[code].filter((d) => d.id !== OWN_DECK);
    save();
    viewBrowse(code, deckId);
  }));
}

export {
  viewBrowse,
};
