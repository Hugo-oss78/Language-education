import { getLanguage } from '../../data/languages.js';
import { icon } from '../icons.js';
import { findInBase, translationsFrom } from '../lookup.js';
import { isMature, isNew } from '../srs.js';
import { save, store, today } from '../storage.js';
import { alternatives, normalize } from '../text.js';
import { translateOnline } from '../translate.js';
import {
  $id, banner, esc, go, interleave, langAttrs, loadLanguage, OWN_DECK, ownDeck, pageHead,
  render, setActiveTab, setTheme, stateOf, toast,
} from '../ui/core.js';
import { bindSpeak, speakBtn } from '../ui/speech.js';

// ---------- Ajouter un mot ----------


async function viewAdd(code) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  setTheme('#f4c76b');
  const { decks } = await loadLanguage(code);
  const all = decks.flatMap((d) => d.cards);
  const deckTitle = Object.fromEntries(decks.map((d) => [d.id, d.title]));
  let side = 'target';

  render(`
    ${banner(interleave([code], [{ icon: 'plus', hue: '#f4c76b' }, { icon: 'book', hue: '#f4c76b' }]), { compact: true })}
    ${pageHead({
      back: { href: `#/lang/${code}`, label: lang.name },
      eyebrow: 'Mes mots',
      mark: icon('pen'),
      title: 'Ajouter un mot',
      lede: 'Lingua vérifie d’abord s’il existe déjà, puis te propose sa traduction.',
    })}
    <form id="add-form" class="add-form glass" autocomplete="off">
      <div class="segmented" role="radiogroup" aria-label="Langue du mot">
        <button type="button" role="radio" aria-checked="true" data-side="target">En ${lang.name.toLowerCase()}</button>
        <button type="button" role="radio" aria-checked="false" data-side="fr">En français</button>
      </div>
      <input name="word" required maxlength="80" placeholder="Le mot ou l’expression…" ${langAttrs(lang)} autocapitalize="off" spellcheck="false">
      <button class="btn primary full" type="submit">${icon('check')} Vérifier</button>
    </form>
    <section id="add-result" aria-live="polite"></section>
  `);

  const form = $id('add-form');
  const result = $id('add-result');
  form.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => {
    side = b.dataset.side;
    form.querySelectorAll('[data-side]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    form.word.setAttribute('lang', side === 'fr' ? 'fr' : code);
    form.word.setAttribute('dir', side === 'fr' ? 'ltr' : lang.dir);
    form.word.focus();
  }));
  form.word.focus();

  const cardHtml = (c) => {
    const st = stateOf(c);
    const status = store.boosted[c.id] && isNew(st) ? 'Dans tes mots du jour' : isNew(st) ? 'Pas encore appris' : isMature(st) ? 'Maîtrisé' : 'En cours';
    return `
      <div class="found glass" style="--rim:var(--gold)">
        <div class="word-top">
          <strong ${langAttrs(lang)}>${esc(c.term)}</strong>
          ${speakBtn(c.term, 'small')}
          <span class="chip">${status}</span>
        </div>
        ${c.translit ? `<span class="translit">${esc(c.translit)}</span>` : ''}
        <span class="word-fr">${esc(c.fr)}</span>
        <span class="muted small">Paquet : ${esc(deckTitle[c.deckId] || '')}</span>
        ${store.boosted[c.id] && isNew(st)
          ? ''
          : `<button type="button" class="btn primary" data-boost="${esc(c.id)}">${icon('star')} ${isNew(st) ? 'L’apprendre aujourd’hui' : 'Le réviser aujourd’hui'}</button>`}
      </div>`;
  };

  const check = (word) => {
    const { exact, close } = findInBase(word, all, side);
    if (exact.length) {
      const own = exact.some((c) => c.deckId === OWN_DECK);
      result.innerHTML = `
        <p class="verdict ok">${icon('check')} ${own ? 'Tu as déjà ajouté ce mot' : 'Ce mot est déjà dans Lingua'}</p>
        <p class="muted small">Traduction : <b class="gold">${esc(translationsFrom(exact, side).join(' · '))}</b></p>
        ${exact.slice(0, 3).map(cardHtml).join('')}`;
    } else {
      result.innerHTML = `
        ${close.length ? `
          <p class="muted small">Pas trouvé tel quel. Tu voulais dire… ?</p>
          <div class="suggest">${close.map((c) => `<button type="button" class="chip-btn glass" data-fill="${esc(side === 'fr' ? alternatives(c.fr)[0] : c.term)}">${esc(side === 'fr' ? c.fr : c.term)}</button>`).join('')}</div>` : ''}
        <p class="verdict">${icon('sparkle')} Nouveau mot pour Lingua</p>
        ${newWordForm(word)}`;
      bindNewWord(word);
    }
    bindSpeak(result, code);
    result.querySelectorAll('[data-boost]').forEach((b) => b.addEventListener('click', () => {
      const c = all.find((x) => x.id === b.dataset.boost);
      if (isNew(stateOf(c))) store.boosted[c.id] = today();
      else store.progress[c.id] = { ...stateOf(c), due: Date.now() };
      save();
      toast(isNew(stateOf(c)) ? 'Ajouté à tes mots du jour' : 'Il sera révisé aujourd’hui');
      b.replaceWith(Object.assign(document.createElement('a'), { className: 'btn', href: `#/session/${code}/all`, textContent: 'Lancer la séance du jour' }));
    }));
    result.querySelectorAll('[data-fill]').forEach((b) => b.addEventListener('click', () => {
      form.word.value = b.dataset.fill;
      check(form.word.value);
    }));
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const newWordForm = (word) => {
    const frSide = side === 'fr';
    return `
      <form id="new-word" class="add-form glass" autocomplete="off">
        <label>${frSide ? `En ${lang.name.toLowerCase()}` : 'En français'}
          <input name="translation" required maxlength="120" ${frSide ? langAttrs(lang) : 'lang="fr"'} placeholder="La traduction…">
        </label>
        <div class="online">
          <button type="button" class="chip-btn glass" id="suggest">${icon('globe')} Proposer une traduction</button>
          <p class="muted small">Le mot est envoyé au service gratuit MyMemory pour être traduit. Vérifie toujours la proposition.</p>
          <div id="proposals" class="suggest"></div>
        </div>
        ${lang.code === 'ne' || lang.code === 'ar' ? `<label>Translittération (facultatif)<input name="translit" maxlength="120" lang="fr" placeholder="ex. namaste"></label>` : ''}
        <label>Exemple (facultatif)<input name="example" maxlength="200" ${langAttrs(lang)} placeholder="Une phrase où tu l’as rencontré"></label>
        <button class="btn primary full" type="submit">${icon('plus')} Ajouter à mes mots</button>
      </form>`;
  };

  const bindNewWord = (word) => {
    const f = $id('new-word');
    let machine = false;
    f.translation.addEventListener('input', () => { machine = false; });
    $id('suggest').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const box = $id('proposals');
      btn.disabled = true;
      box.innerHTML = '<span class="muted small">Recherche…</span>';
      try {
        const from = side === 'fr' ? 'fr' : code;
        const to = side === 'fr' ? code : 'fr';
        const list = await translateOnline(word, from, to);
        box.innerHTML = list.length
          ? list.map((t) => `<button type="button" class="chip-btn glass" data-pick="${esc(t)}">${esc(t)}</button>`).join('')
          : '<span class="muted small">Aucune proposition. Saisis la traduction toi-même.</span>';
        box.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
          f.translation.value = b.dataset.pick;
          machine = true;
          box.querySelectorAll('[data-pick]').forEach((x) => x.classList.toggle('picked', x === b));
        }));
      } catch (err) {
        box.innerHTML = `<span class="muted small">Impossible de traduire en ligne (${esc(err.message)}). Saisis la traduction toi-même.</span>`;
      } finally {
        btn.disabled = false;
      }
    });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const translation = f.translation.value.trim();
      if (!translation) return f.translation.focus();
      const term = side === 'fr' ? translation : word.trim();
      const fr = side === 'fr' ? word.trim() : translation;
      // Dernière vérification : la traduction saisie existe-t-elle déjà ?
      const dup = findInBase(term, all, 'target').exact.find((c) => normalize(c.fr) === normalize(fr));
      if (dup) return toast('Ce mot existe déjà avec cette traduction.');
      const translit = f.translit?.value.trim() || '';
      const example = f.example.value.trim();
      const notes = [machine ? 'Traduction automatique : à vérifier' : '', 'Ajouté par toi'].filter(Boolean).join(' · ');
      ownDeck(code, true).cards.push({
        key: `u${Date.now().toString(36)}`,
        fr, term,
        ...(translit ? { translit } : {}),
        ...(example ? { example } : {}),
        note: notes,
        added: today(),
      });
      save();
      result.innerHTML = `
        <div class="step-done glass" style="--rim:var(--gold)">
          <p class="kicker">${icon('check')} Ajouté à tes mots</p>
          <strong ${langAttrs(lang)}>${esc(term)}</strong>
          <span class="muted">${esc(fr)}</span>
          <p class="muted small">Il fera partie de tes nouveaux mots du jour, en priorité.</p>
          <div class="btn-row center">
            <a class="btn primary" href="#/session/${code}/${OWN_DECK}?learn=1">L’apprendre maintenant</a>
            <button type="button" class="btn" id="another">Ajouter un autre mot</button>
          </div>
        </div>`;
      $id('another').addEventListener('click', () => viewAdd(code));
      form.word.value = '';
    });
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.word.value.trim()) check(form.word.value);
  });
}

export {
  viewAdd,
};
