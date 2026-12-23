// Fonctionnement hors ligne : l'app est mise en cache, mais le réseau passe en premier
// pour que chaque mise en ligne arrive tout de suite sur les téléphones.

const VERSION = 'pushpull-v1.27.0';
const TIMEOUT = 3000; // au-delà, la copie locale prend le relais
let slowUntil = 0; // réseau lent constaté : on sert le cache sans refaire attendre fichier par fichier
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/main.js',
  './js/data.js',
  './js/exercises.js',
  './js/engine.js',
  './js/steps.js',
  './js/store.js',
  './js/theme.js',
  './js/ui.js',
  './js/progress.js',
  './js/stats.js',
  './js/progres-ui.js',
  './js/share.js',
  './js/plates.js',
  './js/gear.js',
  './js/coach.js',
  './js/custom.js',
  './js/preview.js',
  './js/anim.js',
  './fonts/inter.woff2',
  './fonts/space-grotesk.woff2',
  './fonts/bangers.woff2',
  './fonts/comic-neue-700.woff2',
  './fonts/anton.woff2',
  './fonts/barlow-condensed-500.woff2',
  './fonts/barlow-condensed-700.woff2',
  './icons/icon-192.png',
  './icons/logo-336.jpg',
  './icons/apple-touch-icon.png',
  './icons/favicon-48.png'
];

self.addEventListener('install', (e) => {
  // cache: 'reload' contourne le cache HTTP du navigateur : on stocke bien les nouveaux fichiers.
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Fichiers de l'app : réseau d'abord (toujours la dernière version), cache si hors ligne ou réseau trop lent.
  const network = fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(async (res) => {
    if (res.ok) await (await caches.open(VERSION)).put(req, res.clone());
    return res;
  });
  // La réponse tardive met quand même le cache à jour.
  e.waitUntil(network.catch(() => {}));
  e.respondWith(caches.match(req, { ignoreSearch: true })
    .then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
    .then((cached) => {
      if (!cached) return network; // première visite : on attend le réseau
      if (Date.now() < slowUntil) return cached;
      let timer;
      const late = new Promise((done) => { timer = setTimeout(() => { slowUntil = Date.now() + 15000; done(cached); }, TIMEOUT); });
      return Promise.race([network.catch(() => cached), late]).finally(() => clearTimeout(timer));
    }));
});
