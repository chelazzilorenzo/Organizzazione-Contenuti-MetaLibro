// Agenda MetaLibro: tiene l'app disponibile anche senza connessione.
// Quando cambi i file, aumenta il numero di versione qui sotto.
const VERSION = 'agenda-ml-v9';
const SHELL = ['./', 'index.html', 'config.js', 'supabase.js', 'manifest.webmanifest',
  'ml-192.png', 'ml-512.png', 'ml-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png', 'favicon-48.png', 'logo-badge.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase e font: sempre dalla rete
  // Prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata se sei offline.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
