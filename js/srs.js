// Répétition espacée : algorithme FSRS-6 (Free Spaced Repetition Scheduler, logiciel libre),
// avec ses paramètres par défaut. Chaque carte a une « stabilité » (en jours : le délai au bout
// duquel on a encore 90 % de chances de s'en souvenir) et une « difficulté » (de 1 à 10).
// Formules et paramètres repris des implémentations de référence (py-fsrs, fsrs-rs, ts-fsrs).
//
// Les cartes déjà vues avec l'ancien algorithme (SM-2 : facilité + intervalle) sont converties
// sans rien perdre à leur prochaine révision : leur date de révision prévue ne change pas.

export const GRADES = Object.freeze({ AGAIN: 0, HARD: 1, GOOD: 2, EASY: 3 });

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const MAX_INTERVAL = 3650; // jours
const RETENTION = 0.9; // probabilité visée de s'en souvenir au moment de la révision

// FSRS-6, paramètres par défaut (w0 … w20).
export const W = Object.freeze([
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796,
  1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
]);
const DECAY = -W[20];
const FACTOR = 0.9 ** (1 / DECAY) - 1;
const S_MIN = 0.001;

const clampD = (d) => Math.min(10, Math.max(1, d));
const clampS = (s) => Math.max(S_MIN, s);
// Les notes de l'app (0 à 3) correspondent aux notes FSRS 1 à 4.
const rating = (grade) => grade + 1;

export function retrievability(elapsedDays, stability) {
  return (1 + (FACTOR * elapsedDays) / stability) ** DECAY;
}

export function intervalFor(stability) {
  const days = (stability / FACTOR) * (RETENTION ** (1 / DECAY) - 1);
  return Math.min(MAX_INTERVAL, Math.max(1, Math.round(days)));
}

function initialDifficulty(r) {
  return W[4] - Math.exp(W[5] * (r - 1)) + 1;
}

function nextDifficulty(d, r) {
  const delta = -W[6] * (r - 3);
  const damped = d + ((10 - d) * delta) / 9;
  return clampD(W[7] * initialDifficulty(4) + (1 - W[7]) * damped);
}

function shortTermStability(s, r) {
  let inc = Math.exp(W[17] * (r - 3 + W[18])) * s ** -W[19];
  if (r > 1) inc = Math.max(inc, 1);
  return clampS(s * inc);
}

function recallStability(d, s, rr, r) {
  const hard = r === 2 ? W[15] : 1;
  const easy = r === 4 ? W[16] : 1;
  return clampS(s * (1 + Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp((1 - rr) * W[10]) - 1) * hard * easy));
}

function forgetStability(d, s, rr) {
  const long = W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp((1 - rr) * W[14]);
  const short = s / Math.exp(W[17] * W[18]);
  return clampS(Math.min(long, short));
}

export function newCardState() {
  return { stability: 0, difficulty: 0, interval: 0, reps: 0, lapses: 0, due: 0, last: 0, seen: false };
}

export function isNew(state) {
  return !state || !state.seen;
}

export function isDue(state, now = Date.now()) {
  return !isNew(state) && state.due <= now;
}

// Carte suivie avec l'ancien algorithme (SM-2) : on estime sa stabilité et sa difficulté.
// À 90 % de rétention visée, l'intervalle FSRS est égal à la stabilité : l'ancien intervalle
// donne donc la stabilité, et la facilité (1,3 à ~3) donne la difficulté (10 à ~1).
export function migrate(state) {
  if (!state || isNew(state) || state.stability > 0) return state;
  const ease = state.ease ?? 2.5;
  const difficulty = clampD(5 + ((2.5 - ease) * 5) / 1.2);
  const interval = state.interval || 0;
  const stability = interval > 0 ? interval : W[0];
  const last = interval > 0 ? state.due - interval * DAY : state.due - MINUTE;
  const { ease: _ease, ...rest } = state;
  return { ...newCardState(), ...rest, stability, difficulty, last, seen: true };
}

// Retourne un nouvel état (l'état d'origine n'est jamais modifié).
export function review(state, grade, now = Date.now()) {
  if (!Object.values(GRADES).includes(grade)) throw new RangeError(`Note inconnue : ${grade}`);
  const r = rating(grade);
  const prev = migrate(state);
  const s = { ...newCardState(), ...prev, seen: true };

  if (!(s.stability > 0)) {
    // Première fois.
    s.stability = clampS(W[r - 1]);
    s.difficulty = clampD(initialDifficulty(r));
  } else {
    const elapsed = Math.max(0, Math.floor((now - (s.last || now)) / DAY));
    if (elapsed < 1) {
      // Revue le jour même (dans la séance) : effet à court terme seulement.
      s.stability = shortTermStability(s.stability, r);
    } else {
      const rr = retrievability(elapsed, s.stability);
      s.stability = r === 1 ? forgetStability(s.difficulty, s.stability, rr) : recallStability(s.difficulty, s.stability, rr, r);
    }
    s.difficulty = nextDifficulty(s.difficulty, r);
  }
  s.last = now;

  if (grade === GRADES.AGAIN) {
    s.lapses += s.reps > 0 ? 1 : 0;
    s.reps = 0;
    s.interval = 0;
    s.due = now + MINUTE; // on la revoit dans la même séance
    return s;
  }
  s.interval = intervalFor(s.stability);
  s.reps += 1;
  s.due = now + s.interval * DAY;
  return s;
}

// Aperçu lisible de l'intervalle obtenu pour chaque bouton.
export function previewIntervals(state, now = Date.now()) {
  return Object.values(GRADES).map((g) => formatDelay(review(state, g, now).due - now));
}

export function formatDelay(ms) {
  if (ms < DAY) return `${Math.max(1, Math.round(ms / MINUTE))} min`;
  const days = Math.round(ms / DAY);
  if (days < 31) return `${days} j`;
  if (days < 365) return `${Math.round(days / 30)} mois`;
  return `${(days / 365).toFixed(1).replace('.0', '')} an`;
}

// Une carte est « maîtrisée » quand son intervalle atteint 3 semaines.
export function isMature(state) {
  return !isNew(state) && state.interval >= 21;
}

// Mots « qui coincent » : déjà vus, mais oubliés plusieurs fois ou jugés difficiles par FSRS.
// Le score sert à les classer, du plus coriace au moins coriace.
export function struggleScore(state) {
  const s = migrate(state);
  if (isNew(s)) return 0;
  return (s.lapses || 0) * 2 + (s.difficulty || 0);
}

export function isStuck(state) {
  const s = migrate(state);
  if (isNew(s)) return false;
  const lapses = s.lapses || 0;
  const d = s.difficulty || 0;
  return lapses >= 2 || d >= 7 || (lapses >= 1 && d >= 6);
}
