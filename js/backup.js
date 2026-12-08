// Sauvegarde complète de l'app : tout ce que Lingua garde sur l'appareil (clés « lingua.* ») —
// profils adultes et leur progression, TOEIC blancs, Mode Enfant, voix choisies.
// Un seul fichier JSON à garder (Fichiers, iCloud, e-mail…) pour tout retrouver sur un autre appareil.
// Les anciennes sauvegardes (version 1 : un seul profil) restent importables.

const PREFIX = 'lingua.';
const META = 'lingua.backup'; // { at, snoozeUntil } : date de la dernière sauvegarde, rappel repoussé
const DAY = 24 * 60 * 60 * 1000;
export const REMIND_AFTER_DAYS = 30;
export const REMIND_MIN_CARDS = 20;

function keys() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX) && k !== META) out.push(k);
    }
  } catch { /* stockage indisponible */ }
  return out.sort();
}

export function backupText(now = new Date()) {
  const data = {};
  for (const k of keys()) data[k] = localStorage.getItem(k);
  return JSON.stringify({ app: 'lingua', version: 2, kind: 'complete', exportedAt: now.toISOString(), keys: data }, null, 2);
}

// Sauvegarde complète ? (sinon : ancienne sauvegarde d'un seul profil, gérée par storage.js)
export function isFullBackup(parsed) {
  return parsed?.app === 'lingua' && parsed.version === 2 && parsed.keys && typeof parsed.keys === 'object';
}

// Remplace toutes les données de l'app par celles de la sauvegarde. L'app doit ensuite être rechargée.
export function restoreFull(parsed) {
  if (!isFullBackup(parsed)) throw new Error('Ce fichier n’est pas une sauvegarde complète de Lingua.');
  const entries = Object.entries(parsed.keys);
  for (const [k, v] of entries) {
    if (!k.startsWith(PREFIX) || k === META || typeof v !== 'string') throw new Error('Fichier de sauvegarde abîmé.');
  }
  for (const k of keys()) localStorage.removeItem(k);
  for (const [k, v] of entries) localStorage.setItem(k, v);
  markBackedUp();
  return entries.length;
}

function meta() {
  try { return JSON.parse(localStorage.getItem(META)) || {}; } catch { return {}; }
}

function writeMeta(m) {
  try { localStorage.setItem(META, JSON.stringify(m)); } catch { /* rien */ }
}

export function lastBackup() {
  return meta().at || null;
}

export function markBackedUp(at = Date.now()) {
  writeMeta({ ...meta(), at, snoozeUntil: null });
}

export function snoozeReminder(days = 7, now = Date.now()) {
  writeMeta({ ...meta(), snoozeUntil: now + days * DAY });
}

// Faut-il rappeler de sauvegarder ? Seulement quand il y a quelque chose à perdre
// (au moins 20 mots vus), jamais sauvegardé ou pas depuis 30 jours, et rappel non repoussé.
export function backupDue(cardsSeen, now = Date.now()) {
  if (cardsSeen < REMIND_MIN_CARDS) return false;
  const m = meta();
  if (m.snoozeUntil && now < m.snoozeUntil) return false;
  return !m.at || now - m.at > REMIND_AFTER_DAYS * DAY;
}

// Télécharge le fichier (sur iPhone : « Enregistrer dans Fichiers » ou partage).
export function downloadBackup(today) {
  const blob = new Blob([backupText()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `lingua-sauvegarde-${today}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  markBackedUp();
}
