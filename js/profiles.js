// Profils adultes : plusieurs personnes peuvent apprendre sur le même appareil, chacune avec
// sa progression, ses réglages, ses mots et ses TOEIC blancs. Le profil d'origine (« main »)
// garde les clés de stockage historiques, pour que rien ne change pour qui n'utilise qu'un profil.
// (Le Mode Enfant a ses propres profils, indépendants de ceux-ci.)

const KEY = 'lingua.profiles';
const MAIN = 'main';
export const PROFILE_KEYS = ['lingua.v1', 'lingua.toeic.v1']; // données propres à chaque profil
export const MAX_PROFILES = 6;
const HUES = ['#e3b35a', '#7fb6d9', '#f09a6a', '#9cc98a', '#c79bf2', '#f07fa0'];

function read() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.list) && d.list.length) return d;
  } catch { /* stockage indisponible */ }
  return { active: MAIN, list: [{ id: MAIN, name: 'Moi', hue: HUES[0] }] };
}

function write(d) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; }
}

export function profiles() {
  return read().list;
}

export function activeProfile() {
  const d = read();
  return d.list.find((p) => p.id === d.active) || d.list[0];
}

// Clé de stockage d'une donnée pour un profil (le profil d'origine garde la clé historique).
export function dataKey(base, id = activeProfile().id) {
  return id === MAIN ? base : `${base}.${id}`;
}

function cleanName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
}

export function addProfile(name) {
  const d = read();
  const clean = cleanName(name);
  if (!clean) throw new Error('Donne un prénom au profil.');
  if (d.list.length >= MAX_PROFILES) throw new Error(`${MAX_PROFILES} profils au maximum.`);
  if (d.list.some((p) => p.name.toLowerCase() === clean.toLowerCase())) throw new Error('Ce prénom est déjà pris.');
  const id = `p${Date.now().toString(36)}`;
  const used = new Set(d.list.map((p) => p.hue));
  d.list.push({ id, name: clean, hue: HUES.find((h) => !used.has(h)) || HUES[d.list.length % HUES.length] });
  write(d);
  return id;
}

export function renameProfile(id, name) {
  const d = read();
  const clean = cleanName(name);
  if (!clean) throw new Error('Donne un prénom au profil.');
  if (d.list.some((p) => p.id !== id && p.name.toLowerCase() === clean.toLowerCase())) throw new Error('Ce prénom est déjà pris.');
  const p = d.list.find((x) => x.id === id);
  if (p) p.name = clean;
  write(d);
}

// Supprime un profil et toutes ses données (jamais le profil actif).
export function removeProfile(id) {
  const d = read();
  if (id === d.active) throw new Error('On ne peut pas supprimer le profil en cours.');
  if (!d.list.some((p) => p.id === id)) return;
  d.list = d.list.filter((p) => p.id !== id);
  for (const base of PROFILE_KEYS) {
    try { localStorage.removeItem(dataKey(base, id)); } catch { /* rien */ }
  }
  write(d);
}

// Change de profil. L'app se recharge ensuite pour relire les données du nouveau profil.
export function switchProfile(id) {
  const d = read();
  if (!d.list.some((p) => p.id === id)) return false;
  d.active = id;
  return write(d);
}

// Aperçu des données d'un profil (sans le charger) : jours d'affilée et mots appris.
export function profileSummary(id) {
  try {
    const data = JSON.parse(localStorage.getItem(dataKey('lingua.v1', id))) || {};
    const learned = Object.values(data.progress || {}).filter((s) => s?.seen).length;
    const days = Object.keys(data.history || {}).sort();
    return { learned, lastDay: days[days.length - 1] || null };
  } catch {
    return { learned: 0, lastDay: null };
  }
}
