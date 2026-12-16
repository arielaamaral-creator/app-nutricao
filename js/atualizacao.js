// Aviso de versão nova do app.
// Cada atualização muda a versão do CACHE no sw.js. O app guarda a versão com que abriu e,
// com ele aberto, confere de tempos em tempos se o sw.js do site mudou. Se mudou, mostra
// "Tem atualização no app" com o botão "Atualizar agora".
// Não depende só do service worker: no APK (WebView do Android) ele não avisa direito.
// Confere ao voltar para o app (inclusive o "resume" do APK) e a cada 5 minutos.

const INTERVALO_MS = 5 * 60e3;
const MIN_ENTRE_CHECAGENS_MS = 15e3;

export function versaoDoSw(texto) {
  const m = /const\s+CACHE\s*=\s*['"]([^'"]+)['"]/.exec(String(texto || ''));
  return m ? m[1] : null;
}

export function temVersaoNova(versaoAberta, versaoSite) {
  return !!versaoAberta && !!versaoSite && versaoAberta !== versaoSite;
}

export function mostrarAvisoAtualizacao(doc = document) {
  if (doc.getElementById('aviso-atualizacao')) return;
  const el = doc.createElement('div');
  el.id = 'aviso-atualizacao';
  el.setAttribute('role', 'alert');
  el.innerHTML = `<div class="aa-txt"><b>✨ Tem atualização no app</b><small>Toque em Atualizar agora para usar a versão nova.</small></div>
    <div class="aa-bts"><button type="button" class="aa-sim primary">Atualizar agora</button><button type="button" class="aa-nao link">Depois</button></div>`;
  el.querySelector('.aa-sim').addEventListener('click', () => { el.querySelector('.aa-sim').textContent = 'Atualizando…'; atualizarAgora(); });
  el.querySelector('.aa-nao').addEventListener('click', () => el.remove());
  doc.body.appendChild(el);
}

// Busca o sw.js direto do site (sem cache do navegador nem da CDN).
async function versaoDoSite() {
  try {
    const r = await fetch(`./sw.js?checar=${Date.now()}`, { cache: 'no-store' });
    return r.ok ? versaoDoSw(await r.text()) : null;
  } catch { return null; }
}

async function atualizarAgora() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.update().catch(() => {});
      const nova = reg.installing || reg.waiting;
      if (nova) await new Promise((ok) => { nova.addEventListener('statechange', () => { if (nova.state === 'activated') ok(); }); setTimeout(ok, 4000); });
    }
  } catch { /* segue para recarregar */ }
  location.reload();
}

export function iniciarAtualizacoes() {
  if (!/^https?:$/.test(location.protocol)) return;
  let versaoAberta = null;
  let avisado = false;
  let ultima = 0;

  const conferir = async (forcar = false) => {
    if (avisado || (!forcar && Date.now() - ultima < MIN_ENTRE_CHECAGENS_MS)) return;
    ultima = Date.now();
    const v = await versaoDoSite();
    if (!v) return;
    if (!versaoAberta) { versaoAberta = v; return; }
    if (temVersaoNova(versaoAberta, v)) { avisado = true; mostrarAvisoAtualizacao(); }
  };

  // Versão com que o app abriu (a tela acabou de vir do site).
  conferir(true);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      reg.update().catch(() => {});
      // Versão nova instalada com o app aberto: confere e avisa.
      reg.addEventListener('updatefound', () => setTimeout(() => conferir(true), 1500));
    }).catch(() => {});
  }

  const aoVoltar = () => { if (document.visibilityState !== 'hidden') conferir(); };
  document.addEventListener('visibilitychange', aoVoltar);
  document.addEventListener('resume', aoVoltar); // APK (Capacitor) ao voltar do segundo plano
  window.addEventListener('focus', aoVoltar);
  window.addEventListener('online', aoVoltar);
  setInterval(() => conferir(), INTERVALO_MS);
}
