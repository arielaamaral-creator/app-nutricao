// Guarda os arquivos do app para abrir sem internet. Mude a versão a cada atualização.
const CACHE = 'nutri-v27';
const ASSETS = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'logo.png', 'favicon.png',
  'js/app.js', 'js/calc.js', 'js/menu.js', 'js/foods.js', 'js/store.js', 'js/chart.js', 'js/plan.js', 'js/extras.js', 'js/shopping.js', 'js/progress.js', 'js/demo.js', 'js/coach.js', 'js/recipes.js', 'js/lookup.js', 'js/activity.js', 'js/chatcoach.js', 'js/chatapi.js', 'js/ops.js', 'js/snapshot.js', 'js/sync.js', 'js/bodymap.js', 'js/body3d.js', 'js/howto.js', 'js/planimport.js', 'js/questionario.js', 'js/health.js', 'themes/amora.css', 'themes/matcha.css', 'themes/mare.css', 'themes/pitaya.css', 'vendor/zxing/zxing.min.js', 'vendor/anthropic/anthropic.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Rede primeiro (pega atualizações), cache se estiver sem internet.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  // no-cache: confere com o servidor em vez de usar a cópia de até 10 min do navegador.
  const req = e.request.mode === 'navigate' ? e.request.url : e.request;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
