// Service worker : permet d'utiliser l'application hors ligne.
// Pense à changer VERSION à chaque mise à jour des fichiers.
const VERSION = 'lingua-v40';
const FILES = [
  './',
  'index.html',
  'css/style.css',
  'css/kids.css',
  'css/toeic.css',
  'js/app.js',
  'js/ui/core.js',
  'js/ui/speech.js',
  'js/views/home.js',
  'js/views/placement.js',
  'js/views/language.js',
  'js/views/path.js',
  'js/views/browse.js',
  'js/views/add.js',
  'js/views/session.js',
  'js/views/dialogue.js',
  'js/views/stats.js',
  'js/views/method.js',
  'js/views/settings.js',
  'js/views/read.js',
  'js/views/profiles.js',
  'js/profiles.js',
  'js/backup.js',
  'js/srs.js',
  'js/text.js',
  'js/storage.js',
  'js/exercises.js',
  'js/icons.js',
  'js/path.js',
  'js/placement.js',
  'js/voices.js',
  'js/lookup.js',
  'js/translate.js',
  'js/kids/engine.js',
  'js/kids/store.js',
  'js/kids/ui.js',
  'js/kids/content.js',
  'js/toeic/engine.js',
  'js/toeic/ui.js',
  'data/languages.js',
  'data/en.js',
  'data/en-beginner.js',
  'data/stories.js',
  'data/es.js',
  'data/id.js',
  'data/ne.js',
  'data/ar.js',
  'data/kids/words.js',
  'data/toeic/test1.js',
  'data/toeic/test2.js',
  'img/toeic/t1-desk.jpg',
  'img/toeic/t1-bicycles.jpg',
  'img/toeic/t1-delivery.jpg',
  'img/toeic/t2-cook.jpg',
  'img/toeic/t2-meeting-room.jpg',
  'img/toeic/t2-market.jpg',
  'data/kids/en.js',
  'data/kids/es.js',
  'data/kids/id.js',
  'data/kids/ne.js',
  'data/kids/ar.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'fonts/fraunces-latin-600-normal.woff2',
  'fonts/fraunces-latin-700-normal.woff2',
  'fonts/ibm-plex-sans-latin-400-normal.woff2',
  'fonts/ibm-plex-sans-latin-500-normal.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Réseau d'abord (pour avoir les mises à jour), cache si hors ligne.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(
    // « no-cache » : on demande toujours au serveur si le fichier a changé (sinon le navigateur
    // peut resservir une ancienne version pendant quelques minutes après une mise à jour).
    // Une ouverture de page (navigate) ne peut pas être recopiée telle quelle : on repart de son adresse.
    fetch(event.request.mode === 'navigate'
      ? new Request(event.request.url, { cache: 'no-cache' })
      : new Request(event.request, { cache: 'no-cache' }))
      .then((response) => {
        const copy = response.clone();
        if (response.ok) caches.open(VERSION).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true })),
  );
});
