// Guarda os arquivos do app para abrir sem internet. Mude a versão a cada atualização.
const CACHE = 'nutri-v109-privacidade';
const ASSETS = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'logo.png', 'favicon.png',
  'js/receitas-serie.js',
  'js/app.js', 'js/jejum.js', 'js/atualizacao.js', 'js/basebr.js', 'js/medidas.js', 'data/alimentos-br.json', 'js/acervo.js', 'js/preparos.js', 'acervo.css', 'comum.css', 'js/calc.js', 'js/menu.js', 'js/foods.js', 'js/store.js', 'js/chart.js', 'js/plan.js', 'js/extras.js', 'js/shopping.js', 'js/preparo.js', 'js/progress.js', 'js/demo.js', 'js/coach.js', 'js/recipes.js', 'js/lookup.js', 'js/activity.js', 'js/chatcoach.js', 'js/chatapi.js', 'js/ops.js', 'js/exames.js', 'js/paises.js', 'js/snapshot.js', 'js/sync.js', 'js/casa.js', 'js/conta.js', 'js/conta-ui.js', 'js/bodymap.js', 'js/body3d.js', 'js/howto.js', 'js/planimport.js', 'js/questionario.js', 'js/health.js', 'js/lembretes.js', 'js/healthconnect.js', 'js/relogios.js', 'js/ias.js', 'js/termos.js', 'js/privacidade.js', 'js/aprender.js', 'js/substituicao.js', 'js/pdf.js', 'vendor/jspdf/jspdf.umd.min.js', 'themes/amora.css', 'themes/matcha.css', 'themes/mare.css', 'themes/pitaya.css', 'vendor/zxing/zxing.min.js', 'vendor/qrcode/qrcode.js', 'vendor/anthropic/anthropic.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => /^nutri-v[0-9]/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Rede primeiro (pega atualizações), cache se estiver sem internet.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  // O próprio sw.js (conferência de versão nova) vai sempre direto ao site, sem guardar.
  if (new URL(e.request.url).pathname.endsWith('/sw.js')) return;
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

// Lembrete do check-in: o Chrome acorda o app de vez em quando (app instalado) e avisamos se for a hora.
self.addEventListener('periodicsync', (e) => {
  if (e.tag !== 'nutri-lembrete') return;
  e.waitUntil((async () => {
    const r = await (await caches.open('nutri-lembretes')).match('lembretes.json');
    if (!r) return;
    const { cfg, feitos = [] } = await r.json();
    if (!cfg) return;
    const now = new Date();
    const [h, m] = String(cfg.hora || '08:00').split(':').map(Number);
    const last = new Date(now); last.setHours(h || 0, m || 0, 0, 0);
    last.setDate(last.getDate() - ((last.getDay() - Number(cfg.dia) + 7) % 7));
    if (last > now) last.setDate(last.getDate() - 7);
    if (now - last > 3 * 864e5) return;
    const desde = `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, '0')}-${String(last.getDate()).padStart(2, '0')}`;
    if (feitos.some((d) => d >= desde)) return;
    const shown = await self.registration.getNotifications({ tag: 'checkin' });
    if (shown.length) return;
    await self.registration.showNotification('Hora do check-in 📏', { body: 'Leva 1 minuto: peso, energia, fome e sono. Toque para abrir.', icon: 'icon-192.png', badge: 'favicon.png', tag: 'checkin', data: { rota: 'evolucao' } });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL('./#' + (e.notification.data?.rota || 'inicio'), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const w = list[0];
    if (w) { w.navigate(url).catch(() => {}); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
