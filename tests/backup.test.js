import { test } from 'node:test';
import assert from 'node:assert/strict';

// Faux localStorage (Node n'en a pas), avec key() et length comme dans le navigateur.
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  key: (i) => [...mem.keys()][i] ?? null,
  get length() { return mem.size; },
};
const B = await import('../js/backup.js');
const DAY = 864e5;

test('sauvegarde complète : toutes les clés « lingua.* », et rien d’autre', () => {
  mem.clear();
  mem.set('lingua.v1', '{"progress":{}}');
  mem.set('lingua.v1.p1', '{"progress":{"a":1}}');
  mem.set('lingua.profiles', '{"active":"main"}');
  mem.set('lingua.kids.v1', '{"profiles":[]}');
  mem.set('lingua.toeic.v1', '{"attempts":[]}');
  mem.set('lingua.voices', '{"en":"x"}');
  mem.set('autre.app', 'secret');
  const parsed = JSON.parse(B.backupText());
  assert.ok(B.isFullBackup(parsed));
  assert.deepEqual(Object.keys(parsed.keys).sort(), ['lingua.kids.v1', 'lingua.profiles', 'lingua.toeic.v1', 'lingua.v1', 'lingua.v1.p1', 'lingua.voices']);
  assert.equal(B.isFullBackup({ app: 'lingua', version: 1, progress: {} }), false);
});

test('restauration : remplace les données de l’app, garde le reste, refuse un fichier abîmé', () => {
  const backup = JSON.parse(B.backupText());
  mem.set('lingua.v1', '{"progress":{"modifié":1}}');
  mem.set('lingua.v1.p2', 'profil supprimé ensuite');
  assert.equal(B.restoreFull(backup), 6);
  assert.equal(mem.get('lingua.v1'), '{"progress":{}}');
  assert.equal(mem.has('lingua.v1.p2'), false);
  assert.equal(mem.get('autre.app'), 'secret');
  assert.ok(B.lastBackup());
  assert.throws(() => B.restoreFull({ app: 'lingua', version: 2, keys: { 'piege.cle': 'x' } }), /abîmé/);
  assert.throws(() => B.restoreFull({ app: 'autre' }), /complète/);
});

test('rappel : seulement avec assez de mots, jamais sauvegardé ou depuis plus de 30 jours, et repoussable', () => {
  mem.clear();
  const now = Date.UTC(2026, 11, 8);
  assert.equal(B.backupDue(5, now), false); // trop peu de mots vus
  assert.equal(B.backupDue(25, now), true); // jamais sauvegardé
  B.markBackedUp(now - 10 * DAY);
  assert.equal(B.backupDue(25, now), false);
  B.markBackedUp(now - 31 * DAY);
  assert.equal(B.backupDue(25, now), true);
  B.snoozeReminder(7, now);
  assert.equal(B.backupDue(25, now + 2 * DAY), false);
  assert.equal(B.backupDue(25, now + 8 * DAY), true);
});
