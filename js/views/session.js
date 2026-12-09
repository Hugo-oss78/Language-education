import { getLanguage } from '../../data/languages.js';
import {
  bare, choicesFor, clozeOf, initialsOf, KIND_LABELS, KINDS, orderTiles, pickExercise, pickQuizExercise,
  PRODUCTION, productionKinds, productionOf, shuffle, tokens,
} from '../exercises.js';
import { icon } from '../icons.js';
import { stepAfter } from '../path.js';
import { orderFresh } from '../placement.js';
import {
  GRADES, isDue, isNew, isStuck, previewIntervals, review, struggleScore,
} from '../srs.js';
import { logReview, save, store, streak } from '../storage.js';
import { alternatives, closestAnswer, diffChars, gradeSentence, gradeTyped, normalize } from '../text.js';
import {
  app, banner, counts, esc, exampleHtml, go, interleave, langAttrs, loadLanguage, loadPath,
  newLeftToday, onLeave, OWN_DECK, pct, plural, progressBar, render, setActiveTab, setTheme,
  startLevel, stateOf, stepHref, tipsHtml,
} from '../ui/core.js';
import { bindSpeak, canRecognize, canSpeak, recognizeOnce, speak, speakBtn } from '../ui/speech.js';

// ---------- Séance (révisions, nouveaux mots, quiz) ----------

// Séance « écriture » : des mots déjà vus (les plus urgents d'abord), à réemployer dans des phrases.
function buildWriteQueue(cards, opts) {
  const seen = cards.filter((c) => !isNew(stateOf(c))).sort((a, b) => stateOf(a).due - stateOf(b).due);
  const withSentence = seen.filter((c) => productionKinds(c, opts.canListen).length);
  const list = [...withSentence, ...seen.filter((c) => !withSentence.includes(c))].slice(0, 12);
  return shuffle(list).map((card) => ({ card, kind: pickExercise(stateOf(card), card, opts) }));
}

// Séance « Mots qui coincent » : les mots les plus souvent oubliés ou les plus difficiles.
function buildStuckQueue(cards, opts) {
  const stuck = cards.filter((c) => isStuck(stateOf(c)))
    .sort((a, b) => struggleScore(stateOf(b)) - struggleScore(stateOf(a)))
    .slice(0, 15);
  return shuffle(stuck).map((card) => ({ card, kind: pickExercise(stateOf(card), card, { ...opts, mode: 'auto' }) }));
}

function buildQueue(cards, code, deckOnly, opts, learn = false) {
  if (opts.mode === 'write') return buildWriteQueue(cards, opts);
  if (opts.mode === 'stuck') return buildStuckQueue(cards, opts);
  const now = Date.now();
  // Révisions dues, mélangées : alterner les thèmes aide à mieux retenir.
  const due = shuffle(cards.filter((c) => isDue(stateOf(c), now)));
  // Nouveautés dans l'ordre du parcours, en alternant alphabet et vocabulaire.
  // Depuis le parcours, on peut toujours découvrir quelques cartes de l'étape, même quota atteint.
  const limit = learn ? Math.max(newLeftToday(code), 8) : newLeftToday(code);
  // Les mots ajoutés par l'utilisateur (ou mis en avant) passent en premier, hors quota (20 max par séance).
  const mine = (c) => c.deckId === OWN_DECK || store.boosted[c.id];
  const priority = cards.filter((c) => mine(c) && isNew(stateOf(c))).slice(0, 20);
  const letters = cards.filter((c) => c.script && !mine(c) && isNew(stateOf(c)));
  // Avec un test de niveau, les nouveaux mots commencent au point de départ (les plus faciles ensuite).
  const others = orderFresh(cards.filter((c) => !c.script && !mine(c) && isNew(stateOf(c))), startLevel(code));
  const fresh = [...priority];
  const freshLimit = limit + priority.length;
  while (fresh.length < freshLimit && (letters.length || others.length)) {
    if (letters.length) fresh.push(letters.shift());
    if (others.length && fresh.length < freshLimit) fresh.push(others.shift());
  }
  let queue = due.map((card) => ({ card, kind: pickExercise(stateOf(card), card, opts) }));
  // Les nouveaux mots arrivent intercalés entre les révisions (les mots choisis d'abord).
  fresh.forEach((card, i) => queue.splice(Math.min(queue.length, i * 2 + 1), 0, { card, kind: 'intro' }));
  if (!queue.length && deckOnly) {
    queue = cards.filter((c) => !isNew(stateOf(c)))
      .sort((a, b) => stateOf(a).due - stateOf(b).due).slice(0, 15)
      .map((card) => ({ card, kind: pickExercise(stateOf(card), card, opts) }));
  }
  return queue;
}

function buildQuiz(cards, opts) {
  const seen = cards.filter((c) => !isNew(stateOf(c)));
  const pool = seen.length >= 6 ? seen : cards;
  return shuffle(pool).slice(0, 10).map((card) => ({ card, kind: pickQuizExercise(card, opts) }));
}

async function viewSession(code, deckId = 'all', { quiz = false, mode, learn = false } = {}) {
  setActiveTab('home');
  const lang = getLanguage(code);
  if (!lang) return go('#/');
  const { decks } = await loadLanguage(code);
  const wanted = deckId.split('+');
  const scope = deckId === 'all' ? decks : decks.filter((d) => wanted.includes(d.id));
  if (!scope.length) return go(`#/lang/${code}`);
  store.settings.lastLang = code;
  save();

  const deckOf = Object.fromEntries(decks.map((d) => [d.id, d]));
  const pool = decks.flatMap((d) => d.cards);
  const byTerm = new Map(pool.map((c) => [c.term, c]));
  // Les intrus viennent de cartes du même type (lettres avec lettres, phrases avec phrases).
  const poolFor = (card) => pool.filter((c) => c.script === card.script && c.sentence === card.sentence);
  const opts = { canListen: canSpeak(code), mode: mode || store.settings.mode };
  const cards = scope.flatMap((d) => d.cards);
  const queue = quiz ? buildQuiz(cards, opts) : buildQueue(cards, code, deckId !== 'all', opts, learn);
  // Étape du parcours concernée (séance sur un seul thème) : on note son état avant la séance.
  const path = !quiz && scope.length === 1 && deckId !== 'all' ? await loadPath(code) : null;
  const pathStep = path ? { type: 'deck', id: scope[0].id } : null;
  const wasDone = pathStep ? path.statusOf(pathStep).done : false;
  const back = `#/lang/${code}`;
  const writing = !quiz && opts.mode === 'write';
  const stuckMode = !quiz && opts.mode === 'stuck';
  const title = quiz ? (scope.length > 1 && deckId !== 'all' ? 'Quiz de l’unité' : 'Quiz éclair') : writing ? 'Séance écriture' : stuckMode ? 'Mots qui coincent' : deckId === 'all' ? 'Séance du jour' : scope[0].title;
  const total = new Set(queue.map((q) => q.card.id)).size;
  const tally = { right: 0, wrong: 0, fresh: 0 };
  const finished = new Set();
  let keys = {};

  if (!total && stuckMode) {
    setTheme(lang.hue);
    return render(`
      ${banner(interleave([code], [{ icon: 'trophy', hue: '#9cc98a' }, { icon: 'star', hue: '#9cc98a' }]))}
      <section class="empty">
        <h1>Aucun mot ne coince</h1>
        <p class="muted">Les mots que tu oublies souvent ou que tu trouves difficiles apparaîtront ici, pour un entraînement ciblé.</p>
        <div class="btn-row center">
          <a class="btn primary" href="#/session/${code}/all">${icon('bolt')} Séance du jour</a>
          <a class="btn" href="${back}">Retour</a>
        </div>
      </section>`);
  }
  if (!total && writing) {
    setTheme(lang.hue);
    return render(`
      ${banner(interleave([code], [{ icon: 'pen', hue: '#f4c76b' }, { icon: 'star', hue: '#f4c76b' }]))}
      <section class="empty">
        <h1>Pas encore de mots à écrire</h1>
        <p class="muted">La séance écriture réutilise les mots que tu as déjà appris. Commence par une séance du jour.</p>
        <div class="btn-row center">
          <a class="btn primary" href="#/session/${code}/all">${icon('bolt')} Séance du jour</a>
          <a class="btn" href="${back}">Retour</a>
        </div>
      </section>`);
  }
  if (!total) {
    setTheme(lang.hue);
    return render(`
      ${banner(interleave([code], [{ icon: 'trophy', hue: '#f4c76b' }, { icon: 'star', hue: '#f4c76b' }]))}
      <section class="empty">
        <h1>Tout est à jour !</h1>
        <p class="muted">Aucune carte à revoir et le quota de nouveaux mots du jour est atteint.
        Augmente-le dans les <a href="#/settings">réglages</a>, ou lance un quiz.</p>
        <div class="btn-row center">
          <a class="btn primary" href="#/quiz/${code}/${deckId}">${icon('target')} Quiz éclair</a>
          <a class="btn" href="${back}">Retour</a>
        </div>
      </section>`);
  }

  const onKey = (e) => {
    const typing = e.target.matches('input, textarea');
    if (e.key === 'Enter' && keys.enter && !(typing && !keys.enterInInput)) { e.preventDefault(); keys.enter(); return; }
    if (typing) return;
    if (e.key === ' ' && keys.space) { e.preventDefault(); keys.space(); return; }
    if (/^[1-4]$/.test(e.key) && keys.num) keys.num(Number(e.key) - 1);
  };
  document.addEventListener('keydown', onKey);
  // Mode concentration : pas de barre d'onglets, boutons d'action toujours visibles.
  document.body.classList.add('in-session');
  const stop = () => {
    document.removeEventListener('keydown', onKey);
    document.body.classList.remove('in-session');
  };
  onLeave(stop);

  const $ = (sel) => app.querySelector(sel);
  const controls = (html) => { $('#controls').innerHTML = html; bindSpeak($('#controls'), code); };

  function frame(card, label, kindIcon, body) {
    const d = deckOf[card.deckId];
    setTheme(d.hue);
    render(`
      <div class="session">
        <header class="session-head">
          <a class="icon-btn ghost" href="${back}" aria-label="Quitter la séance">${icon('x')}</a>
          <div class="progress wide" role="progressbar" aria-valuenow="${finished.size}" aria-valuemin="0" aria-valuemax="${total}" aria-label="Progression">
            <span style="width:${pct(finished.size, total)}%"></span>
          </div>
          <span class="counter">${finished.size}/${total}</span>
        </header>
        ${banner(interleave([code], [{ icon: d.icon, hue: d.hue }]), { compact: true })}
        <p class="kind-chip">${icon(kindIcon)} <span>${label}</span><span class="sep">·</span><span class="muted">${esc(quiz || stuckMode ? title : d.title)}</span></p>
        <article class="exercise glass" style="--rim:${d.hue}" aria-live="polite">${body}</article>
        <div id="controls" class="controls"></div>
      </div>`);
    bindSpeak(app, code);
    keys = {};
  }

  function termBlock(card, cls = '') {
    const showTranslit = card.translit && !(card.script && cls !== 'small');
    return `
      <div class="term ${cls}${card.script ? ' is-letter' : ''}${card.sentence ? ' is-sentence' : ''}">
        <span class="term-text glow" ${langAttrs(lang)}>${esc(card.term)}</span>
        ${card.script ? '' : speakBtn(card.term)}
      </div>
      ${showTranslit ? `<div class="translit">${esc(card.translit)}</div>` : ''}`;
  }

  function answerBlock(card) {
    return `
      <div class="answer-block">
        ${termBlock(card, 'small')}
        <div class="fr">${esc(card.fr)}</div>
        ${exampleHtml(card, lang)}
        ${card.note ? `<p class="note">${icon('lightbulb')} ${esc(card.note)}</p>` : ''}
      </div>`;
  }

  let currentKind = null;
  function next() {
    const item = queue.shift();
    if (!item) return finish();
    currentKind = item.kind;
    (RENDERERS[item.kind] || RENDERERS[KINDS.MCQ_MEANING])(item.card);
  }

  // Enregistre le résultat d'un exercice.
  function settle(card, grade) {
    const prev = stateOf(card);
    const ok = grade !== GRADES.AGAIN;
    if (ok) tally.right++; else tally.wrong++;
    if (quiz) {
      finished.add(card.id);
      logReview(false, ok, code);
    } else if (!ok && PRODUCTION.has(currentKind)) {
      // Phrase entière ratée : le mot lui-même est peut-être su. On le note « Difficile »
      // (pas d'oubli compté) et il revient un peu plus loin, avec le mot seul à écrire.
      store.progress[card.id] = review(prev, GRADES.HARD);
      logReview(false, false, code);
      queue.splice(Math.min(queue.length, 3), 0, { card, kind: card.sentence ? KINDS.ORDER : KINDS.TYPE });
    } else {
      store.progress[card.id] = review(prev, grade);
      logReview(isNew(prev), ok, code);
      if (ok) finished.add(card.id);
      else queue.splice(Math.min(queue.length, 3), 0, { card, kind: pickExercise(stateOf(card), card, opts) });
    }
    save();
  }

  // Correction immédiate, puis « Continuer ».
  // Ce que l'on a écrit, avec les lettres en trop (barrées) et celles qui manquaient (soulignées).
  function mineHtml(given, target, ok) {
    if (given === undefined || !String(given).trim()) return '';
    const ops = ok && target ? diffChars(given, target) : null;
    // Bonne réponse sans texte de référence (phrase remise dans l'ordre…) ou identique : rien à montrer.
    if (ok && (!ops || ops.every((o) => o.type === 'same'))) return '';
    const body = ops
      ? ops.map((o) => (o.type === 'same' ? esc(o.text) : o.type === 'del' ? `<del>${esc(o.text)}</del>` : `<ins>${esc(o.text)}</ins>`)).join('')
      : `<span class="wrong">${esc(given)}</span>`;
    return `<p class="mine"><span class="kicker">Tu as écrit</span> <span class="mine-text" ${ops ? langAttrs(lang) : ''}>${body}</span></p>`;
  }

  function showResult(card, { ok, close = false, given, target, hinted = false }) {
    const okText = close && !hinted ? 'Presque ! Attention à l’orthographe' : close ? 'Bonne réponse, avec un indice' : 'Bonne réponse';
    const verdict = ok
      ? `<p class="verdict ok">${icon('check')} ${okText}</p>`
      : `<p class="verdict ko">${icon('x')} Pas tout à fait</p>`;
    const zone = document.createElement('div');
    zone.className = 'result';
    zone.innerHTML = verdict + mineHtml(given, target, ok) + answerBlock(card);
    $('.exercise').append(zone);
    $('.exercise').classList.add(ok ? 'is-ok' : 'is-ko');
    bindSpeak(zone, code);
    // Écoute : le texte entendu s'affiche à la place de la consigne, bien visible.
    const heard = $('#heard');
    if (heard) {
      heard.className = 'heard';
      heard.innerHTML = `<span class="kicker">Tu as entendu</span><strong ${langAttrs(lang)}>${esc(alternatives(card.term)[0])}</strong>${card.translit ? `<span class="translit">${esc(card.translit)}</span>` : ''}`;
    }
    if (store.settings.autoSpeak && canSpeak(code) && !card.script) speak(card.term, code);
    const initial = ok ? (close ? GRADES.HARD : GRADES.GOOD) : GRADES.AGAIN;
    let grade = initial;
    controls(`
      ${!ok && given ? '<button type="button" class="link small center-link" id="override">J’avais raison (synonyme)</button>' : ''}
      <button type="button" class="btn primary full" id="continue">Continuer <kbd>Entrée</kbd></button>`);
    // « J'avais raison » reste à sa place et devient « Annuler » : un appui en trop ne fait pas passer
    // à la question suivante, et un double appui rapide n'annule pas aussitôt.
    let lastToggle = 0;
    $('#override')?.addEventListener('click', (e) => {
      if (Date.now() - lastToggle < 600) return;
      lastToggle = Date.now();
      const counted = grade !== initial;
      grade = counted ? initial : GRADES.GOOD;
      zone.querySelector('.verdict').outerHTML = counted
        ? `<p class="verdict ko">${icon('x')} Pas tout à fait</p>`
        : `<p class="verdict ok">${icon('check')} Compté comme juste</p>`;
      e.currentTarget.textContent = counted ? 'J’avais raison (synonyme)' : 'Annuler : compter comme faux';
    });
    const proceed = () => { keys = {}; settle(card, grade); next(); };
    $('#continue').addEventListener('click', proceed);
    $('#continue').focus({ preventScroll: true });
    keys = { enter: proceed, enterInInput: true };
  }

  function choiceButtons(options, inTarget) {
    return `<div class="choices">${options.map((o, i) => {
      const c = inTarget ? byTerm.get(o) : null;
      const letter = c?.script;
      return `<button type="button" class="choice" data-i="${i}">
        <kbd>${i + 1}</kbd><span class="${letter ? 'letter' : ''}" ${inTarget ? langAttrs(lang) : ''}>${esc(o)}</span>${c?.translit && !letter ? `<small class="translit">${esc(c.translit)}</small>` : ''}
      </button>`;
    }).join('')}</div>`;
  }

  function bindChoices(card, options, correct) {
    const pick = (i) => {
      if (options[i] === undefined || $('.choice[disabled]')) return;
      const ok = options[i] === correct;
      app.querySelectorAll('.choice').forEach((b, j) => {
        b.disabled = true;
        if (options[j] === correct) b.classList.add('right');
        else if (j === i) b.classList.add('wrong');
      });
      showResult(card, { ok });
    };
    app.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => pick(Number(b.dataset.i))));
    keys = { num: pick };
  }

  function typeForm(placeholder, attrs) {
    return `
      <form class="type-form" autocomplete="off">
        <input name="guess" ${attrs} placeholder="${esc(placeholder)}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Ta réponse">
        <button class="btn primary" type="submit" aria-label="Vérifier">${icon('check')}</button>
      </form>
      <button type="button" class="link small" id="hint">${icon('lightbulb')} Un indice ?</button>`;
  }

  function bindType(card, answers, hintText, grade = gradeTyped) {
    const form = $('.type-form');
    let hinted = false;
    form.guess.focus();
    $('#hint').addEventListener('click', (e) => {
      hinted = true;
      e.currentTarget.outerHTML = `<p class="hint">${hintText}</p>`;
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const given = form.guess.value;
      if (!given.trim()) return form.guess.focus();
      const res = grade(given, ...answers);
      form.remove();
      $('#hint')?.remove();
      // Un indice utilisé plafonne la note à « Difficile ».
      showResult(card, {
        ok: res !== 'wrong',
        close: res === 'close' || (hinted && res === 'exact'),
        hinted: hinted && res === 'exact',
        given,
        target: closestAnswer(given, ...answers),
      });
    });
  }

  function hintFor(answer) {
    const b = bare(alternatives(answer)[0]);
    const letters = b.replace(/\s/g, '').length;
    return `Commence par « <b>${esc(b.slice(0, Math.max(1, Math.ceil(b.length / 4))))}</b>… » · ${plural(letters, 'lettre')}`;
  }

  const RENDERERS = {
    intro(card) {
      tally.fresh++;
      const what = card.script ? 'Nouvelle lettre' : card.sentence ? 'Nouvelle phrase' : 'Nouveau mot';
      frame(card, what, 'sparkle', `
        <div class="intro">
          <span class="new-badge">${icon('star')} ${card.script || card.sentence ? 'Nouvelle' : 'Nouveau'}</span>
          ${termBlock(card)}
          <div class="fr big-fr">${esc(card.fr)}</div>
          ${exampleHtml(card, lang)}
          ${card.note ? `<p class="note">${icon('lightbulb')} ${esc(card.note)}</p>` : ''}
          ${tipsHtml(deckOf[card.deckId], { compact: true })}
        </div>`);
      if (store.settings.autoSpeak && canSpeak(code) && !card.script) speak(card.term, code);
      controls(`<button type="button" class="btn primary full" id="got">Je retiens <kbd>Entrée</kbd></button>`);
      const proceed = () => {
        keys = {};
        // Test juste après un ou deux autres exercices : rappel à court terme.
        queue.splice(Math.min(queue.length, 2), 0, { card, kind: pickExercise(stateOf(card), card, opts) });
        next();
      };
      $('#got').addEventListener('click', proceed);
      keys = { enter: proceed };
    },

    [KINDS.MCQ_MEANING](card) {
      const options = choicesFor(card, poolFor(card), 'fr');
      frame(card, KIND_LABELS[KINDS.MCQ_MEANING], 'target', `<div class="prompt">${termBlock(card)}</div>${choiceButtons(options, false)}`);
      bindChoices(card, options, card.fr);
    },

    [KINDS.MCQ_TERM](card) {
      const options = choicesFor(card, poolFor(card), 'term');
      frame(card, KIND_LABELS[KINDS.MCQ_TERM], 'target', `<div class="prompt"><span class="prompt-fr glow">${esc(card.fr)}</span></div>${choiceButtons(options, true)}`);
      bindChoices(card, options, card.term);
    },

    [KINDS.LISTEN](card) {
      const options = choicesFor(card, poolFor(card), 'fr');
      frame(card, KIND_LABELS[KINDS.LISTEN], 'headphones', `
        <div class="prompt listen">
          <button type="button" class="play" data-say="${esc(card.term)}" aria-label="Réécouter">${icon('speaker')}</button>
          <p class="muted small" id="heard">Qu’as-tu entendu ? Touche le haut-parleur pour réécouter.</p>
        </div>${choiceButtons(options, false)}`);
      setTimeout(() => speak(card.term, code), 250);
      bindChoices(card, options, card.fr);
    },

    [KINDS.CLOZE_MCQ](card) {
      const cz = clozeOf(card);
      if (!cz) return RENDERERS[KINDS.MCQ_TERM](card);
      const options = choicesFor(card, poolFor(card), 'bare', Math.random, 4, cz.answer);
      frame(card, KIND_LABELS[KINDS.CLOZE_MCQ], 'quote', `
        <div class="prompt cloze">
          <p class="sentence" ${langAttrs(lang)}>${esc(cz.before)}<span class="blank">?</span>${esc(cz.after)}</p>
          <p class="example-fr">${esc(card.exampleFr || `(${card.fr})`)}</p>
        </div>${choiceButtons(options, true)}`);
      bindChoices(card, options, cz.answer);
    },

    [KINDS.CLOZE_TYPE](card) {
      const cz = clozeOf(card);
      if (!cz) return RENDERERS[KINDS.TYPE](card);
      frame(card, KIND_LABELS[KINDS.CLOZE_TYPE], 'pen', `
        <div class="prompt cloze">
          <p class="sentence" ${langAttrs(lang)}>${esc(cz.before)}<span class="blank">?</span>${esc(cz.after)}</p>
          <p class="example-fr">${esc(card.exampleFr || '')} <span class="muted">(${esc(card.fr)})</span></p>
          ${typeForm('Le mot manquant…', langAttrs(lang))}
        </div>`);
      bindType(card, [cz.answer, card.term, card.translit], hintFor(cz.answer));
    },

    [KINDS.TYPE](card) {
      if (card.script) {
        frame(card, 'Écris le son', 'pen', `
          <div class="prompt">
            ${termBlock(card)}
            ${typeForm('En lettres latines…', 'lang="fr"')}
          </div>`);
        return bindType(card, [card.translit, card.key], hintFor(card.translit));
      }
      frame(card, KIND_LABELS[KINDS.TYPE], 'pen', `
        <div class="prompt">
          <span class="prompt-fr glow">${esc(card.fr)}</span>
          ${typeForm(`En ${lang.name.toLowerCase()}…`, langAttrs(lang))}
          ${card.translit ? '<p class="muted small form-note">Écriture locale ou lettres latines : les deux sont acceptées.</p>' : ''}
        </div>`);
      bindType(card, [card.term, card.translit], hintFor(card.translit || card.term));
    },

    // Production de phrases entières : traduire, reconstruire à partir des initiales, dictée.
    [KINDS.TRANSLATE](card) {
      const p = productionOf(card);
      if (!p) return RENDERERS[KINDS.TYPE](card);
      frame(card, KIND_LABELS[KINDS.TRANSLATE], 'pen', `
        <div class="prompt">
          <span class="prompt-fr glow sentence-fr">${esc(p.fr)}</span>
          <p class="muted small">Écris toute la phrase${card.sentence ? '' : ` (avec « ${esc(alternatives(card.term)[0])} »)`}.</p>
          ${typeForm(`En ${lang.name.toLowerCase()}…`, langAttrs(lang))}
        </div>`);
      bindType(card, [p.target], `${esc(initialsOf(p.target))}`, gradeSentence);
    },

    [KINDS.REBUILD](card) {
      const p = productionOf(card);
      if (!p) return RENDERERS[KINDS.TYPE](card);
      frame(card, KIND_LABELS[KINDS.REBUILD], 'puzzle', `
        <div class="prompt">
          <p class="initials glow" ${langAttrs(lang)}>${esc(initialsOf(p.target))}</p>
          <p class="example-fr">${esc(p.fr)}</p>
          <p class="muted small">Chaque mot est réduit à sa première lettre : réécris la phrase en entier.</p>
          ${typeForm('La phrase complète…', langAttrs(lang))}
        </div>`);
      const words = tokens(p.target);
      bindType(card, [p.target], `Début : « <b ${langAttrs(lang)}>${esc(words.slice(0, Math.ceil(words.length / 3)).join(' '))}</b>… »`, gradeSentence);
    },

    [KINDS.DICTATION](card) {
      const p = productionOf(card, { needFr: false });
      if (!p || !canSpeak(code)) return RENDERERS[KINDS.TYPE](card);
      frame(card, KIND_LABELS[KINDS.DICTATION], 'headphones', `
        <div class="prompt listen">
          <button type="button" class="play" data-say="${esc(p.target)}" aria-label="Réécouter">${icon('speaker')}</button>
          <p class="muted small">Écoute, puis écris ce que tu entends. Tu peux réécouter autant de fois que tu veux.</p>
          ${typeForm('Ce que tu entends…', langAttrs(lang))}
        </div>`);
      setTimeout(() => speak(p.target, code), 250);
      bindType(card, [p.target], `${esc(initialsOf(p.target))}${p.fr ? `<br><span class="muted">${esc(p.fr)}</span>` : ''}`, gradeSentence);
    },

    [KINDS.ORDER](card) {
      const reps = stateOf(card)?.reps || 0;
      const { answer, tiles } = orderTiles(card, poolFor(card), Math.random, quiz ? 1 : Math.min(2, reps));
      frame(card, KIND_LABELS[KINDS.ORDER], 'shuffle', `
        <div class="prompt"><span class="prompt-fr glow">${esc(card.fr)}</span></div>
        <div class="order-answer" ${langAttrs(lang)} aria-live="polite"></div>
        <div class="order-bank" ${langAttrs(lang)}>
          ${tiles.map((t, i) => `<button type="button" class="tile" data-t="${i}">${esc(t)}</button>`).join('')}
        </div>`);
      controls(`<button type="button" class="btn primary full" id="check" disabled>Vérifier <kbd>Entrée</kbd></button>`);
      const chosen = [];
      const answerEl = $('.order-answer');
      const bankEl = $('.order-bank');
      const refresh = () => { $('#check').disabled = !chosen.length; };
      bankEl.addEventListener('click', (e) => {
        const b = e.target.closest('.tile');
        if (!b || b.disabled) return;
        chosen.push(b.dataset.t);
        b.disabled = true;
        answerEl.insertAdjacentHTML('beforeend', `<button type="button" class="tile placed" data-t="${b.dataset.t}">${b.innerHTML}</button>`);
        refresh();
      });
      answerEl.addEventListener('click', (e) => {
        const b = e.target.closest('.tile');
        if (!b || answerEl.classList.contains('locked')) return;
        chosen.splice(chosen.indexOf(b.dataset.t), 1);
        b.remove();
        bankEl.querySelector(`[data-t="${b.dataset.t}"]`).disabled = false;
        refresh();
      });
      const check = () => {
        if (!chosen.length || answerEl.classList.contains('locked')) return;
        answerEl.classList.add('locked');
        bankEl.querySelectorAll('.tile').forEach((b) => { b.disabled = true; });
        const given = chosen.map((i) => tiles[i]).join(' ');
        showResult(card, { ok: normalize(given) === normalize(answer.join(' ')), given });
      };
      $('#check').addEventListener('click', check);
      keys = { enter: check };
    },

    [KINDS.SPEAK](card) {
      frame(card, KIND_LABELS[KINDS.SPEAK], 'mic', `
        <div class="prompt speak-ex">
          ${termBlock(card)}
          <div class="fr">${esc(card.fr)}</div>
          <p class="muted small">Écoute, puis répète à voix haute en imitant la mélodie de la phrase.</p>
          ${canRecognize() ? `<button type="button" class="mic" id="mic" aria-label="Parler">${icon('mic')}</button><p class="heard small" id="heard"></p>` : ''}
        </div>`);
      setTimeout(() => speak(card.term, code), 250);
      controls(`
        <div class="self-eval">
          <button type="button" class="btn" id="retry">${icon('x')} Pas encore <kbd>1</kbd></button>
          <button type="button" class="btn primary" id="said">${icon('check')} Bien dit <kbd>2</kbd></button>
        </div>`);
      // Auto-évaluation : la reconnaissance vocale n'est qu'une aide, jamais un verdict.
      const finishWith = (grade) => { keys = {}; settle(card, grade); next(); };
      $('#retry').addEventListener('click', () => finishWith(GRADES.HARD));
      $('#said').addEventListener('click', () => finishWith(GRADES.GOOD));
      keys = { num: (i) => (i === 0 ? finishWith(GRADES.HARD) : i === 1 ? finishWith(GRADES.GOOD) : null), enter: () => finishWith(GRADES.GOOD) };
      $('#mic')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const heardEl = $('#heard');
        btn.classList.add('listening');
        heardEl.textContent = 'Je t’écoute…';
        const heard = await recognizeOnce(code);
        btn.classList.remove('listening');
        if (!heard?.length) {
          heardEl.textContent = 'Je n’ai rien entendu. Réessaie, ou évalue-toi toi-même.';
          return;
        }
        const best = heard.map((h) => gradeTyped(h, card.term, card.translit)).sort((a, b) => ['exact', 'close', 'wrong'].indexOf(a) - ['exact', 'close', 'wrong'].indexOf(b))[0];
        heardEl.innerHTML = `J’ai entendu : « <b>${esc(heard[0])}</b> » · ${best === 'wrong' ? 'pas tout à fait, réessaie !' : best === 'close' ? 'presque !' : 'parfait !'}`;
        heardEl.className = `heard small ${best === 'wrong' ? 'ko' : 'ok'}`;
      });
    },

    [KINDS.FLASH](card) {
      const showFr = Math.random() < 0.5;
      frame(card, KIND_LABELS[KINDS.FLASH], 'cards', `
        <div class="prompt">${showFr ? `<span class="prompt-fr glow">${esc(card.fr)}</span>` : termBlock(card)}</div>`);
      controls(`<button type="button" class="btn primary full" id="reveal">Voir la réponse <kbd>Espace</kbd></button>`);
      const reveal = () => {
        const zone = document.createElement('div');
        zone.className = 'result';
        zone.innerHTML = answerBlock(card);
        $('.exercise').append(zone);
        bindSpeak(zone, code);
        const labels = ['À revoir', 'Difficile', 'Bien', 'Facile'];
        const previews = previewIntervals(stateOf(card));
        controls(`<div class="grades" role="group" aria-label="Évalue ta réponse">${labels.map((l, g) => `
          <button type="button" class="grade g${g}" data-g="${g}"><span>${l}</span><small>${previews[g]}</small><kbd>${g + 1}</kbd></button>`).join('')}</div>`);
        const grade = (g) => { keys = {}; settle(card, g); next(); };
        app.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => grade(Number(b.dataset.g))));
        keys = { num: grade };
      };
      $('#reveal').addEventListener('click', reveal);
      keys = { space: reveal, enter: reveal };
    },
  };

  function finish() {
    stop();
    setTheme(lang.hue);
    const answered = tally.right + tally.wrong;
    const score = answered ? pct(tally.right, answered) : 100;
    // Parcours : étape validée → on propose la suivante ; sinon on montre où en est l'étape.
    let pathHtml = '';
    if (pathStep) {
      const now = path.statusOf(pathStep);
      const after = stepAfter(path.units, pathStep);
      const c = counts(scope[0].cards);
      if (now.done && !wasDone) {
        pathHtml = `
          <div class="step-done glass" style="--rim:var(--gold)">
            <p class="kicker">${icon('check')} Étape validée</p>
            <strong>${esc(scope[0].title)}</strong>
            ${after ? `<a class="btn primary" href="${stepHref(code, after.step)}">Étape suivante : ${esc(path.info(after.step).title)} ${icon('arrow')}</a>` : '<p class="muted">Tu as terminé tout le parcours !</p>'}
          </div>`;
      } else if (!now.done) {
        pathHtml = `
          <div class="step-done glass">
            <p class="muted small">Étape « ${esc(scope[0].title)} »</p>
            ${progressBar(pct(c.learned, c.total), 'Cartes apprises dans cette étape')}
            <p class="muted small">${c.learned}/${c.total} cartes apprises (réussies au moins une fois)</p>
            <a class="btn" href="${stepHref(code, pathStep)}">Continuer l’étape</a>
          </div>`;
      }
    }
    render(`
      ${banner(interleave([code], [{ icon: 'trophy', hue: '#f4c76b' }, { icon: 'star', hue: '#f4c76b' }, { icon: 'flame', hue: '#f09a6a' }]))}
      <section class="empty">
        <p class="kicker">${quiz ? 'Quiz terminé' : 'Séance terminée'}</p>
        <p class="score glow-gold">${score}<small>%</small></p>
        <p class="muted">${plural(tally.right, 'bonne réponse', 'bonnes réponses')} sur ${answered}${tally.fresh ? ` · ${plural(tally.fresh, 'nouveau mot', 'nouveaux mots')}` : ''}</p>
        <p class="saved">${icon('flame')} ${plural(streak(), 'jour')} d’affilée</p>
        ${pathHtml}
        <div class="btn-row center">
          <a class="btn ${pathHtml ? '' : 'primary'}" href="${back}">${pathHtml ? 'Retour' : 'Continuer'}</a>
          <a class="btn" href="#/quiz/${code}/${deckId}">${icon('target')} ${quiz ? 'Rejouer' : 'Quiz éclair'}</a>
        </div>
      </section>`);
  }

  next();
}

export {
  buildQueue, buildQuiz, viewSession,
};
