import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADES, newCardState, review, isDue, isNew, isMature, formatDelay, migrate, retrievability, intervalFor,
} from '../js/srs.js';
import { normalize, checkAnswer, parseCsv, rowsToCards } from '../js/text.js';
import en from '../data/en.js';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 0, 1);

test('FSRS : une nouvelle carte « Bien » revient dans 2 jours, « Facile » plus tard, « Difficile » plus tôt', () => {
  const good = review(undefined, GRADES.GOOD, NOW);
  assert.equal(good.interval, 2); // stabilité initiale w2 = 2,3 jours
  assert.equal(good.due, NOW + 2 * DAY);
  assert.equal(review(undefined, GRADES.EASY, NOW).interval, 8);
  assert.equal(review(undefined, GRADES.HARD, NOW).interval, 1);
});

test('FSRS : les intervalles grandissent quand on révise à la date prévue', () => {
  let s = newCardState();
  let now = NOW;
  const intervals = [];
  for (let i = 0; i < 6; i++) {
    s = review(s, GRADES.GOOD, now);
    intervals.push(s.interval);
    now = s.due;
  }
  intervals.reduce((a, b) => (assert.ok(b > a, `${b} > ${a}`), b));
  assert.ok(isMature(s));
});

test('FSRS : « À revoir » remet la carte dans la séance, baisse la stabilité et monte la difficulté', () => {
  let s = review(undefined, GRADES.GOOD, NOW);
  s = review(s, GRADES.GOOD, s.due);
  const failed = review(s, GRADES.AGAIN, s.due);
  assert.equal(failed.reps, 0);
  assert.equal(failed.lapses, 1);
  assert.ok(failed.stability < s.stability);
  assert.ok(failed.difficulty > s.difficulty);
  assert.ok(failed.due - s.due < DAY);
  assert.ok(isDue(failed, s.due + 2 * 60 * 1000));
});

test('FSRS : « Facile » > « Bien » > « Difficile » ; difficulté bornée de 1 à 10 ; état d’origine intact', () => {
  const base = review(undefined, GRADES.GOOD, NOW);
  const at = base.due;
  const hard = review(base, GRADES.HARD, at).interval;
  const good = review(base, GRADES.GOOD, at).interval;
  const easy = review(base, GRADES.EASY, at).interval;
  assert.ok(hard < good && good < easy, `${hard} < ${good} < ${easy}`);
  let s = newCardState();
  const original = { ...s };
  for (let i = 0; i < 20; i++) s = review(s, GRADES.AGAIN, NOW + i * DAY);
  assert.ok(s.difficulty <= 10 && s.difficulty >= 1);
  assert.deepEqual(newCardState(), original);
});

test('FSRS : la probabilité de souvenir vaut 90 % au bout de la stabilité', () => {
  assert.ok(Math.abs(retrievability(10, 10) - 0.9) < 1e-9);
  assert.equal(intervalFor(10), 10);
});

test('FSRS : une carte de l’ancien algorithme est convertie sans changer sa date prévue', () => {
  const old = { ease: 2.5, interval: 10, reps: 3, lapses: 0, due: NOW + 4 * DAY, seen: true };
  const m = migrate(old);
  assert.equal(m.due, old.due);
  assert.equal(m.stability, 10);
  assert.equal(m.difficulty, 5);
  assert.equal(m.last, NOW - 6 * DAY);
  assert.equal(m.ease, undefined);
  assert.ok(isMature(migrate({ ...old, interval: 30 })));
  // Révisée à la date prévue avec « Bien », elle part plus loin qu’avant.
  assert.ok(review(old, GRADES.GOOD, old.due).interval > 10);
  // Une carte ratée juste avant la mise à jour reste à revoir tout de suite.
  const lapsed = migrate({ ease: 1.5, interval: 0, reps: 0, lapses: 2, due: NOW, seen: true });
  assert.ok(lapsed.difficulty > 8 && isDue(lapsed, NOW));
});

test('isNew / formatDelay', () => {
  assert.ok(isNew(undefined));
  assert.ok(!isNew(review(undefined, GRADES.GOOD, NOW)));
  assert.equal(formatDelay(60 * 1000), '1 min');
  assert.equal(formatDelay(3 * DAY), '3 j');
  assert.equal(formatDelay(90 * DAY), '3 mois');
});

test('comparaison tolérante des réponses', () => {
  assert.ok(checkAnswer('Give up', 'to give up'));
  assert.ok(checkAnswer('realize', 'to realise / to realize'));
  assert.ok(checkAnswer('se reposer', 'se reposer'));
  assert.ok(checkAnswer('bibliotheque', 'une bibliothèque'));
  assert.ok(checkAnswer("it’s a piece of cake", "it's a piece of cake"));
  assert.ok(!checkAnswer('', 'to give up'));
  assert.ok(!checkAnswer('other', 'another'), 'le « an » de another ne doit pas être retiré');
  assert.equal(normalize('Une conférence (magistrale)'), 'conference');
});

test('lecture CSV : séparateurs, guillemets, en-tête', () => {
  const rows = parseCsv('français;anglais;exemple\nla gare;the station;"Where is it; please?"\r\n\nun "chat";a cat;\n');
  assert.deepEqual(rows[1], ['la gare', 'the station', 'Where is it; please?']);
  const cards = rowsToCards(rows);
  assert.equal(cards.length, 2);
  assert.equal(cards[1].fr, 'un "chat"');
  assert.deepEqual(rowsToCards(parseCsv('chien,dog\nchat,cat')).map((c) => c.term), ['dog', 'cat']);
});

test('les paquets d’anglais sont bien formés', () => {
  const ids = new Set();
  for (const deck of en.decks) {
    assert.ok(deck.id && deck.title && deck.cards.length >= 10, deck.id);
    for (const c of deck.cards) {
      assert.ok(c.fr && c.term, `${deck.id}: carte incomplète`);
      const id = `${deck.id}:${c.term}`;
      assert.ok(!ids.has(id), `doublon ${id}`);
      ids.add(id);
    }
  }
});

test('diffChars : lettres en trop et manquantes', async () => {
  const { diffChars, closestAnswer } = await import('../js/text.js');
  assert.deepEqual(diffChars('by the wey', 'by the way'), [
    { type: 'same', text: 'by the w' }, { type: 'del', text: 'e' }, { type: 'add', text: 'a' }, { type: 'same', text: 'y' },
  ]);
  assert.deepEqual(diffChars('By the way', 'by the way'), [{ type: 'same', text: 'By the way' }]);
  assert.deepEqual(diffChars('bonjor', 'bonjour'), [{ type: 'same', text: 'bonjo' }, { type: 'add', text: 'u' }, { type: 'same', text: 'r' }]);
  assert.equal(closestAnswer('hullo', 'hi / hello'), 'hello');
});

test('mots qui coincent : oubliés plusieurs fois ou difficiles, classés du plus coriace', async () => {
  const { isStuck, struggleScore } = await import('../js/srs.js');
  assert.equal(isStuck(undefined), false);
  let easy = review(undefined, GRADES.GOOD, NOW);
  easy = review(easy, GRADES.GOOD, easy.due);
  assert.equal(isStuck(easy), false);
  // Ratée à répétition : elle coince.
  let hard = review(undefined, GRADES.GOOD, NOW);
  for (let i = 1; i <= 3; i++) hard = review(review(hard, GRADES.AGAIN, NOW + i * DAY), GRADES.GOOD, NOW + i * DAY + 120000);
  assert.ok(hard.lapses >= 2 && isStuck(hard));
  assert.ok(struggleScore(hard) > struggleScore(easy));
  // Ancienne carte SM-2 avec une facilité très basse : difficile, donc elle coince aussi.
  assert.ok(isStuck({ ease: 1.3, interval: 2, reps: 1, lapses: 0, due: NOW, seen: true }));
});
