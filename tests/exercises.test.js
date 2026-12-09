import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, clozeOf, choicesFor, pickExercise, shuffle, bare, orderTiles, tokens } from '../js/exercises.js';
import { gradeTyped, normalize, levenshtein } from '../js/text.js';

const seq = (...values) => { let i = 0; return () => values[i++ % values.length]; };

test('phrase à trous : trouve le terme, même sans « to » ni article', () => {
  assert.deepEqual(clozeOf({ term: 'to give up', example: "Don't give up, you're almost there!" }),
    { before: "Don't ", answer: 'give up', after: ", you're almost there!" });
  assert.equal(clozeOf({ term: 'la carta', example: '¿Me trae la carta, por favor?' }).answer, 'la carta');
  assert.equal(clozeOf({ term: '¿qué?', example: '¿Qué quieres comer?' }).answer, 'Qué');
  assert.equal(clozeOf({ term: 'bisa', example: 'Saya bisa berenang.' }).answer, 'bisa');
  assert.equal(clozeOf({ term: 'पानी', example: 'यहाँ पानी छ?' }).answer, 'पानी');
  assert.equal(clozeOf({ term: 'art', example: 'This is a party.' }), null, 'pas de correspondance au milieu d’un mot');
  assert.equal(clozeOf({ term: 'x' }), null);
});

test('bare retire articles et ponctuation', () => {
  assert.equal(bare('to take a break'), 'take a break');
  assert.equal(bare('el pan'), 'pan');
  assert.equal(bare('¿cómo te llamas?'), 'cómo te llamas');
  assert.equal(bare('me llamo…'), 'me llamo');
});

test('QCM : 4 propositions distinctes dont la bonne, intrus du même paquet d’abord', () => {
  const pool = [
    ...['a', 'b', 'c', 'd', 'e'].map((x) => ({ id: `d1${x}`, deckId: 'd1', fr: `fr-${x}`, term: `t-${x}` })),
    ...['f', 'g'].map((x) => ({ id: `d2${x}`, deckId: 'd2', fr: `fr-${x}`, term: `t-${x}` })),
  ];
  const card = pool[0];
  const options = choicesFor(card, pool, 'fr');
  assert.equal(options.length, 4);
  assert.equal(new Set(options).size, 4);
  assert.ok(options.includes('fr-a'));
  assert.ok(options.every((o) => ['fr-a', 'fr-b', 'fr-c', 'fr-d', 'fr-e'].includes(o)), 'intrus du même paquet');
});

test('difficulté progressive selon le nombre de réussites', () => {
  const card = { term: 'to give up', example: "Don't give up!" };
  const first = new Set([0, 0.99].map((r) => pickExercise({ reps: 0 }, card, { rand: () => r })));
  assert.deepEqual([...first].sort(), [KINDS.MCQ_MEANING, KINDS.MCQ_TERM].sort(), 'reconnaissance au début');
  const later = new Set([0, 0.3, 0.6, 0.9].map((r) => pickExercise({ reps: 5 }, card, { rand: () => r, canListen: true })));
  assert.ok(later.has(KINDS.TYPE), 'production écrite ensuite');
  const noListen = [0, 0.3, 0.6, 0.9].map((r) => pickExercise({ reps: 5 }, card, { rand: () => r, canListen: false }));
  assert.ok(!noListen.includes(KINDS.LISTEN), 'pas d’écoute sans voix');
  assert.equal(pickExercise({ reps: 3 }, card, { mode: 'flash' }), KINDS.FLASH);
  const noCloze = [0, 0.4, 0.8].map((r) => pickExercise({ reps: 2 }, { term: 'hello' }, { rand: () => r }));
  assert.ok(noCloze.every((k) => k !== KINDS.CLOZE_TYPE && k !== KINDS.CLOZE_MCQ), 'pas de phrase à trous sans exemple');
});

test('mélange : même contenu, ordre déterministe avec un générateur fixé', () => {
  const out = shuffle([1, 2, 3, 4], seq(0.1, 0.9, 0.5));
  assert.deepEqual([...out].sort(), [1, 2, 3, 4]);
});

test('réponses écrites : exact, presque, faux', () => {
  assert.equal(gradeTyped('give up', 'to give up'), 'exact');
  assert.equal(gradeTyped('recieve', 'to receive'), 'close', 'inversion de lettres tolérée');
  assert.equal(gradeTyped('dhanyabad', 'धन्यवाद', 'dhanyabaad'), 'close', 'translittération approximative');
  assert.equal(gradeTyped('dhanyabaad', 'धन्यवाद', 'dhanyabaad'), 'exact');
  assert.equal(gradeTyped('धन्यवाद', 'धन्यवाद', 'dhanyabaad'), 'exact');
  assert.equal(gradeTyped('shukran', 'شكرا', 'shukran'), 'exact');
  assert.equal(gradeTyped('شُكْرًا', 'شكرا', 'shukran'), 'exact', 'voyelles arabes ignorées');
  assert.equal(gradeTyped('como estas', '¿cómo estás?'), 'exact');
  assert.equal(gradeTyped('cat', 'car'), 'wrong', 'mots courts : aucune tolérance');
  assert.equal(gradeTyped('', 'x'), 'wrong');
  assert.equal(normalize('as-salāmu ʿalaykum'), 'as salamu alaykum');
  assert.equal(levenshtein('kitten', 'sitting'), 3);
});

test('remettre dans l’ordre : mêmes mots, jamais déjà dans l’ordre, intrus en option', () => {
  const card = { id: 'a', sentence: true, term: 'Saya mau pergi ke pantai.' };
  const other = { id: 'b', sentence: true, term: 'Kopi ini terlalu manis.' };
  for (let k = 0; k < 20; k++) {
    const { answer, tiles } = orderTiles(card, [card, other]);
    assert.deepEqual(answer, tokens(card.term));
    assert.deepEqual([...tiles].sort(), [...answer].sort());
    assert.notEqual(tiles.join(' '), answer.join(' '));
  }
  const withExtra = orderTiles(card, [card, other], Math.random, 2);
  assert.equal(withExtra.tiles.length, answer_len(card) + 2);
  function answer_len(c) { return tokens(c.term).length; }
});

test('exercices adaptés aux lettres et aux phrases', () => {
  const letter = { term: 'क', translit: 'ka', script: true };
  assert.equal(pickExercise({ reps: 0 }, letter), KINDS.MCQ_MEANING);
  const letterKinds = new Set([0, 0.4, 0.8].map((r) => pickExercise({ reps: 4 }, letter, { rand: () => r, canListen: true })));
  assert.ok(![...letterKinds].some((k) => k === KINDS.LISTEN || k === KINDS.SPEAK), 'pas d’audio pour une lettre isolée');
  const sentence = { term: 'I usually get up early.', sentence: true };
  const early = new Set([0, 0.9].map((r) => pickExercise({ reps: 0 }, sentence, { rand: () => r })));
  assert.ok(early.has(KINDS.ORDER));
  const late = new Set(Array.from({ length: 20 }, (_, i) => i / 20).map((r) => pickExercise({ reps: 5 }, sentence, { rand: () => r, canListen: true })));
  assert.ok(late.has(KINDS.SPEAK) && late.has(KINDS.TYPE), 'production écrite et orale ensuite');
  const noVoice = [0, 0.3, 0.6, 0.9].map((r) => pickExercise({ reps: 5 }, sentence, { rand: () => r, canListen: false }));
  assert.ok(!noVoice.includes(KINDS.SPEAK) && !noVoice.includes(KINDS.LISTEN), 'rien d’oral sans voix');
});

test('production : phrase à écrire, initiales et exercices possibles', async () => {
  const { productionOf, initialsOf, productionKinds, pickExercise, KINDS, PRODUCTION } = await import('../js/exercises.js');
  const word = { term: 'by the way', fr: 'au fait', example: 'By the way, did you call your mum?', exampleFr: 'Au fait, tu as appelé ta mère ?' };
  assert.deepEqual(productionOf(word), { target: word.example, fr: word.exampleFr });
  assert.equal(initialsOf('By the way, did you call your mum?'), 'B_ t__ w__, d__ y__ c___ y___ m__?');
  assert.deepEqual(productionKinds(word, true), [KINDS.TRANSLATE, KINDS.REBUILD, KINDS.DICTATION]);
  // Sans traduction de l'exemple : seulement la dictée.
  assert.deepEqual(productionKinds({ ...word, exampleFr: '' }, true), [KINDS.DICTATION]);
  // Pas de production pour une écriture non latine ou une phrase trop courte.
  assert.equal(productionOf({ term: 'नमस्ते', translit: 'namaste', example: 'नमस्ते, तपाईंलाई कस्तो छ?', exampleFr: 'Bonjour' }), null);
  assert.equal(productionOf({ term: 'hi', example: 'Hi there', exampleFr: 'Salut' }), null);
  // Séance écriture : toujours un exercice de production quand c'est possible.
  for (let i = 0; i < 20; i++) assert.ok(PRODUCTION.has(pickExercise({ reps: 1 }, word, { mode: 'write', canListen: true })));
  // Mot tout neuf : jamais de phrase entière.
  for (let i = 0; i < 20; i++) assert.ok(!PRODUCTION.has(pickExercise({ reps: 0 }, word, { canListen: true })));
});

test('gradeSentence : tolère fautes de frappe et ponctuation, pas les mots manquants', async () => {
  const { gradeSentence } = await import('../js/text.js');
  const ref = 'By the way, did you call your mum?';
  assert.equal(gradeSentence('by the way did you call your mum', ref), 'exact');
  assert.equal(gradeSentence('By the way, did you cal your mum?', ref), 'close');
  assert.equal(gradeSentence('By the way, you call your mum?', ref), 'close'); // un mot sur 8
  assert.equal(gradeSentence('the way you mum', ref), 'wrong');
  assert.equal(gradeSentence('', ref), 'wrong');
});

test('écriture : dès la 2e rencontre, la majorité des exercices demandent d’écrire', () => {
  const word = { term: 'by the way', fr: 'au fait', example: 'By the way, did you call your mum?', exampleFr: 'Au fait, tu as appelé ta mère ?' };
  const WRITE = new Set([KINDS.TYPE, KINDS.CLOZE_TYPE, KINDS.TRANSLATE, KINDS.REBUILD, KINDS.DICTATION]);
  for (const reps of [1, 2, 3, 5]) {
    const draws = Array.from({ length: 60 }, (_, i) => pickExercise({ reps }, word, { rand: () => (i + 0.5) / 60, canListen: true }));
    const share = draws.filter((k) => WRITE.has(k)).length / draws.length;
    assert.ok(share >= 0.6, `reps ${reps} : ${Math.round(share * 100)} % d’écriture`);
  }
  // Juste après la découverte : on reconnaît d'abord (QCM), on écrit ensuite.
  assert.ok(!WRITE.has(pickExercise({ reps: 0 }, word, { rand: () => 0.1 })));
});
