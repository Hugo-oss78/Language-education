import { test } from 'node:test';
import assert from 'node:assert/strict';

// Faux localStorage (Node n'en a pas) installé avant de charger le module.
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
};
const P = await import('../js/profiles.js');

test('profils : le profil d’origine garde les clés historiques', () => {
  assert.equal(P.activeProfile().id, 'main');
  assert.equal(P.dataKey('lingua.v1'), 'lingua.v1');
  assert.equal(P.dataKey('lingua.toeic.v1'), 'lingua.toeic.v1');
});

test('profils : ajout, changement, données séparées, suppression', () => {
  const id = P.addProfile('  Marion ');
  assert.equal(P.profiles().find((p) => p.id === id).name, 'Marion');
  assert.throws(() => P.addProfile('marion'), /déjà pris/);
  assert.throws(() => P.addProfile('   '), /prénom/);
  assert.equal(P.dataKey('lingua.v1', id), `lingua.v1.${id}`);
  assert.ok(P.switchProfile(id));
  assert.equal(P.activeProfile().id, id);
  assert.equal(P.dataKey('lingua.v1'), `lingua.v1.${id}`);
  mem.set(`lingua.v1.${id}`, JSON.stringify({ progress: { a: { seen: true }, b: { seen: false } }, history: { '2026-12-01': {}, '2026-12-07': {} } }));
  assert.deepEqual(P.profileSummary(id), { learned: 1, lastDay: '2026-12-07' });
  // Impossible de supprimer le profil en cours.
  assert.throws(() => P.removeProfile(id), /en cours/);
  P.renameProfile(id, 'Marion D.');
  assert.equal(P.activeProfile().name, 'Marion D.');
  // Retour au profil d'origine, puis suppression de Marion et de ses données.
  P.switchProfile('main');
  mem.set(`lingua.toeic.v1.${id}`, '{}');
  P.removeProfile(id);
  assert.equal(P.profiles().length, 1);
  assert.equal(mem.has(`lingua.v1.${id}`), false);
  assert.equal(mem.has(`lingua.toeic.v1.${id}`), false);
  assert.equal(P.switchProfile('inconnu'), false);
});

test('profils : nombre limité', () => {
  for (let i = 0; i < P.MAX_PROFILES - 1; i++) P.addProfile(`Personne ${i}`);
  assert.throws(() => P.addProfile('Une de trop'), /maximum/);
});
