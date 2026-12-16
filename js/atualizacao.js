// Aviso de versão nova do app.
// Cada atualização muda o sw.js (a versão do CACHE). O navegador percebe a mudança,
// instala a versão nova e aí mostramos um aviso com o botão "Atualizar agora".
// Confere ao abrir, quando a pessoa volta para o app e a cada 30 minutos (o app pode
// ficar dias aberto em segundo plano no celular).

// A checagem logo ao abrir não precisa de aviso: a tela já veio da internet (rede primeiro).
const JANELA_ABERTURA_MS = 20e3;

export function avisoDeveAparecer({ tinhaVersaoAntes, encontradaEm, abertoEm }) {
  return !!tinhaVersaoAntes && encontradaEm - abertoEm > JANELA_ABERTURA_MS;
}

export function mostrarAvisoAtualizacao(doc = document) {
  if (doc.getElementById('aviso-atualizacao')) return;
  const el = doc.createElement('div');
  el.id = 'aviso-atualizacao';
  el.setAttribute('role', 'alert');
  el.innerHTML = `<div class="aa-txt"><b>✨ Tem atualização no app</b><small>Toque em Atualizar agora, ou feche o app e abra de novo.</small></div>
    <div class="aa-bts"><button type="button" class="aa-sim primary">Atualizar agora</button><button type="button" class="aa-nao link">Depois</button></div>`;
  el.querySelector('.aa-sim').addEventListener('click', () => { el.querySelector('.aa-sim').textContent = 'Atualizando…'; location.reload(); });
  el.querySelector('.aa-nao').addEventListener('click', () => el.remove());
  doc.body.appendChild(el);
}

export function iniciarAtualizacoes() {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  const abertoEm = Date.now();
  const tinhaVersaoAntes = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    reg.addEventListener('updatefound', () => {
      const nova = reg.installing;
      if (!nova || !avisoDeveAparecer({ tinhaVersaoAntes, encontradaEm: Date.now(), abertoEm })) return;
      nova.addEventListener('statechange', () => { if (nova.state === 'activated') mostrarAvisoAtualizacao(); });
    });
    const conferir = () => reg.update().catch(() => {});
    conferir();
    let ultima = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - ultima > 60e3) { ultima = Date.now(); conferir(); }
    });
    setInterval(() => { ultima = Date.now(); conferir(); }, 30 * 60e3);
  }).catch(() => {});
}
