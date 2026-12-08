// Point d'entrée : routeur (une adresse #/… = une page) et mises à jour de l'app.
// Les pages sont dans js/views/, les outils d'affichage et la voix dans js/ui/.
import { isLocked as kidsLocked } from './kids/store.js';
import { app, esc, go, leavePage, onLeave, render, setActiveTab, setTheme, toast } from './ui/core.js';
import { viewAdd } from './views/add.js';
import { viewBrowse } from './views/browse.js';
import { viewDialogue } from './views/dialogue.js';
import { viewHome } from './views/home.js';
import { viewLanguage } from './views/language.js';
import { viewMethod } from './views/method.js';
import { viewPath } from './views/path.js';
import { viewPlacement } from './views/placement.js';
import { viewProfiles } from './views/profiles.js';
import { viewRead, viewStory } from './views/read.js';
import { viewSession } from './views/session.js';
import { viewSettings } from './views/settings.js';
import { viewStats } from './views/stats.js';

// ---------- Routeur ----------

async function route() {
  leavePage();
  const [path, query = ''] = (location.hash || '#/').split('?');
  const [, view, a, b] = path.split('/');
  const params = new URLSearchParams(query);
  try {
    // Mode enfant actif : on ne quitte ses écrans que par l'action parentale (appui long + calcul).
    if (kidsLocked() && view !== 'kids') return go('#/kids/play');
    if (view === 'kids') {
      const { routeKids } = await import('./kids/ui.js');
      onLeave(await routeKids(a, { app, setActiveTab, setTheme, toast }));
    } else if (view === 'toeic') {
      const { routeToeic } = await import('./toeic/ui.js');
      onLeave(await routeToeic(a, b, { app, setActiveTab, setTheme, toast }));
    } else if (view === 'lang') await viewLanguage(a);
    else if (view === 'session') await viewSession(a, b || 'all', { mode: params.get('mode') || undefined, learn: params.has('learn') });
    else if (view === 'path') await viewPath(a);
    else if (view === 'placement') await viewPlacement(a);
    else if (view === 'add') await viewAdd(a);
    else if (view === 'quiz') await viewSession(a, b || 'all', { quiz: true });
    else if (view === 'browse') await viewBrowse(a, b);
    else if (view === 'dialogue') await viewDialogue(a, b);
    else if (view === 'read') await viewRead(a);
    else if (view === 'story') await viewStory(a, b);
    else if (view === 'stats') await viewStats();
    else if (view === 'method') viewMethod();
    else if (view === 'settings') viewSettings();
    else if (view === 'profiles') viewProfiles();
    else await viewHome();
  } catch (err) {
    console.error(err);
    render(`<section class="empty"><h1>Oups…</h1><p class="muted">${esc(err.message)}</p><a class="btn" href="#/">Accueil</a></section>`);
  }
}

window.addEventListener('hashchange', route);
// Un lien vers la page où l'on est déjà (ex. « Continuer l'étape » à la fin d'une séance d'étape)
// ne déclenche rien dans le navigateur : on relance la page pour qu'il se passe bien quelque chose.
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#/"]');
  if (!a || e.defaultPrevented || a.target || e.metaKey || e.ctrlKey) return;
  if (a.getAttribute('href') === location.hash) {
    e.preventDefault();
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
});
route();

// Mises à jour : on vérifie à chaque retour dans l'app (une app installée sur l'écran d'accueil
// ne se recharge presque jamais). Une nouvelle version s'applique tout de suite sur un écran calme,
// sinon au prochain passage sur un tel écran : jamais au milieu d'une séance, d'un test ou du Mode Enfant.
const CALM_VIEWS = ['', 'lang', 'path', 'browse', 'stats', 'method', 'settings', 'read', 'profiles'];
let updateReady = false;

function calmView() {
  const [, view = '', sub] = (location.hash || '#/').split('?')[0].split('/');
  if (view === 'toeic') return !sub; // l'accueil du TOEIC, pas un test en cours
  return CALM_VIEWS.includes(view);
}

function applyUpdateIfCalm() {
  if (updateReady && calmView()) location.reload();
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {});
  // Premier chargement : le service worker prend la main sans qu'il y ait de nouvelle version.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!controlled) { controlled = true; return; }
    updateReady = true;
    applyUpdateIfCalm();
  });
  window.addEventListener('hashchange', applyUpdateIfCalm);
}
