// Tela da conta (Perfil → Backup e app): criar login, entrar, esqueci a senha, código de
// recuperação, enviar a cópia sozinho depois de cada mudança e restaurar no celular novo.
import {
  contaLocal, salvarContaLocal, criarConta, entrarConta, enviarCopia, baixarCopia, trocarSenha,
  apagarConta, pedirLink, lerLinkRedefinir, conferirLink, redefinirSenha, novoCodigoRecuperacao,
  emailValido, codigoValido, temDadosLocais, api,
} from './conta.js';

let ctx = null; // { getState, setState, render, toast, isDemo, esc }
const u = { modo: null, busy: false, link: null, linkInfo: null, codigo: null, restaurar: null, erro: '' };
let timer = null;
let enviando = false;

const esc = (s) => ctx.esc(s);
const quando = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');
const SENHA_MIN = 8;

function campoSenha(name, label, auto = 'new-password') {
  return `<label>${label} <span class="senha-campo"><input name="${name}" type="password" minlength="${SENHA_MIN}" autocomplete="${auto}" required><button type="button" class="link small" data-act="nuvem-olho" aria-label="Mostrar senha">👁️</button></span></label>`;
}

function telaCodigo() {
  return `<div class="nuvem-codigo">
    <p><b>Guarde este código de recuperação.</b> Se um dia você esquecer a senha e não estiver com este celular, só ele traz seus dados de volta. Ninguém mais consegue gerar ele de novo.</p>
    <p class="codigo-rec">${esc(u.codigo)}</p>
    <div class="row"><button class="small" data-act="nuvem-copiar-codigo">Copiar</button></div>
    <p class="hint">Tire um print ou mande para o seu próprio e-mail.</p>
    <label class="check"><input type="checkbox" data-act="nuvem-guardei"> Já guardei o código</label>
    <button class="primary" data-act="nuvem-codigo-ok" disabled>Continuar</button>
  </div>`;
}

export function renderConta() {
  const conta = contaLocal();
  const st = ctx.getState();
  const busy = u.busy ? 'disabled' : '';
  const erro = u.erro ? `<p class="nuvem-erro">${esc(u.erro)}</p>` : '';
  let corpo;
  if (u.codigo) corpo = telaCodigo();
  else if (u.modo === 'redefinir') corpo = telaRedefinir(busy);
  else if (u.restaurar) {
    corpo = `<p>Achamos uma cópia na nuvem de <b>${quando(u.restaurar)}</b>, e este celular também tem dados. Qual você quer manter?</p>
      <div class="stack"><button class="primary" data-act="nuvem-trazer" ${busy}>☁️ Trazer os dados da nuvem</button>
      <button data-act="nuvem-manter" ${busy}>📱 Ficar com os deste celular</button></div>
      <p class="hint">Os que você não escolher são trocados.</p>`;
  } else if (conta) {
    const extra = {
      senha: `<form data-form="nuvem-senha" class="stack">${campoSenha('atual', 'Senha atual', 'current-password')}${campoSenha('nova', 'Senha nova')}${campoSenha('nova2', 'Repita a senha nova')}
        <div class="row"><button class="primary" ${busy}>Trocar senha</button><button type="button" class="link" data-act="nuvem-voltar">Cancelar</button></div></form>`,
      codigo: `<form data-form="nuvem-novo-codigo" class="stack"><p class="hint">O código antigo para de valer.</p>${campoSenha('senha', 'Sua senha', 'current-password')}
        <div class="row"><button class="primary" ${busy}>Gerar código novo</button><button type="button" class="link" data-act="nuvem-voltar">Cancelar</button></div></form>`,
      apagar: `<form data-form="nuvem-apagar" class="stack"><p>Isso apaga sua conta e a cópia da nuvem. Os dados <b>deste celular</b> continuam aqui.</p>${campoSenha('senha', 'Sua senha', 'current-password')}
        <div class="row"><button class="danger" ${busy}>Apagar conta</button><button type="button" class="link" data-act="nuvem-voltar">Cancelar</button></div></form>`,
    }[u.modo] || `<div class="row">
        <button class="small" data-act="nuvem-enviar" ${busy}>${u.busy ? 'Enviando…' : 'Enviar cópia agora'}</button>
        <button class="small" data-act="nuvem-modo" data-v="senha">Trocar senha</button>
        <button class="small" data-act="nuvem-modo" data-v="codigo">Código de recuperação novo</button>
      </div>
      <div class="row"><button class="link" data-act="nuvem-sair">Sair da conta</button><button class="link danger" data-act="nuvem-modo" data-v="apagar">Apagar conta</button></div>`;
    corpo = `<p>Você entrou como <b>${esc(conta.email)}</b>.</p>
      <p class="hint">${ctx.isDemo() ? 'No modo exemplo nada é enviado.' : conta.ultimoEnvio ? `Última cópia: ${quando(conta.ultimoEnvio)}. O app manda uma cópia nova sozinho depois de cada mudança.` : 'Ainda não mandamos nenhuma cópia.'}${conta.falhou ? ` <b>Não consegui enviar a última:</b> ${esc(conta.falhou)}` : ''}</p>${extra}`;
  } else if (u.modo === 'criar' || u.modo === 'entrar') {
    const criar = u.modo === 'criar';
    corpo = `<form data-form="nuvem-${u.modo}" class="stack">
      <label>E-mail <input name="email" type="email" autocomplete="email" required value="${esc(u.email || '')}"></label>
      ${campoSenha('senha', criar ? `Senha (mínimo ${SENHA_MIN} letras ou números)` : 'Senha', criar ? 'new-password' : 'current-password')}
      ${criar ? campoSenha('senha2', 'Repita a senha') : ''}
      <div class="row"><button class="primary" ${busy}>${u.busy ? 'Aguarde…' : criar ? 'Criar login' : 'Entrar'}</button><button type="button" class="link" data-act="nuvem-voltar">Cancelar</button></div>
      ${criar ? '' : '<button type="button" class="link" data-act="nuvem-modo" data-v="esqueci">Esqueci a senha</button>'}
    </form>`;
  } else if (u.modo === 'esqueci') {
    corpo = u.enviado
      ? `<p>Pronto! Se <b>${esc(u.email)}</b> tiver conta, chega um e-mail com o link para criar uma senha nova. Abra o link neste celular. Olhe também no spam.</p><button class="link" data-act="nuvem-voltar">Voltar</button>`
      : `<form data-form="nuvem-esqueci" class="stack"><p class="hint">Mandamos um link para você criar uma senha nova.</p>
        <label>E-mail <input name="email" type="email" autocomplete="email" required value="${esc(u.email || '')}"></label>
        <div class="row"><button class="primary" ${busy}>Mandar o link</button><button type="button" class="link" data-act="nuvem-voltar">Cancelar</button></div></form>`;
  } else {
    corpo = `<p class="hint">Crie um login com e-mail e senha para não perder nada se trocar ou perder o celular. O app tranca uma cópia dos seus dados aqui mesmo, antes de mandar, e ela volta quando você entrar no celular novo. Nem quem cuida do servidor consegue abrir.</p>
      <div class="row"><button class="primary" data-act="nuvem-modo" data-v="criar">Criar login</button><button data-act="nuvem-modo" data-v="entrar">Já tenho login</button></div>`;
  }
  void st;
  return `<section class="card nuvem-card" id="nuvem"><h2>☁️ Login e cópia na nuvem</h2>${erro}${corpo}</section>`;
}

function telaRedefinir(busy) {
  const L = u.link, info = u.linkInfo;
  if (!info) return `<p>Conferindo o link…</p>`;
  if (info.erro) return `<p class="nuvem-erro">${esc(info.erro)}</p><button class="link" data-act="nuvem-voltar">Voltar</button>`;
  const local = contaLocal();
  const temChaveAqui = local?.email === L.email && local.chave;
  const dados = temDadosLocais(ctx.getState());
  const aviso = temChaveAqui ? 'Este celular já está com a sua conta, então a cópia da nuvem continua valendo mesmo sem o código.'
    : !info.temBackup ? ''
    : dados ? 'Sem o código, a cópia antiga não abre mais, e os dados deste celular viram a cópia nova.'
    : 'Sem o código, a cópia antiga não abre mais e sua conta recomeça vazia.';
  return `<form data-form="nuvem-redefinir" class="stack">
    <p>Crie uma senha nova para <b>${esc(L.email)}</b>.</p>
    ${campoSenha('nova', 'Senha nova')}${campoSenha('nova2', 'Repita a senha nova')}
    ${info.temBackup && !temChaveAqui ? `<label>Código de recuperação <small>(o que apareceu quando você criou o login)</small><input name="codigo" autocomplete="off" autocapitalize="characters" placeholder="XXXXX-XXXXX-XXXXX-XXXXX"></label>` : ''}
    ${aviso ? `<p class="hint">${aviso}</p>` : ''}
    <div class="row"><button class="primary" ${busy}>${u.busy ? 'Aguarde…' : 'Salvar senha nova'}</button><button type="button" class="link" data-act="nuvem-voltar">Cancelar</button></div>
  </form>`;
}

// ---------- ações ----------
function fim(msg) { u.busy = false; u.erro = ''; if (msg) ctx.toast(msg, 4000); ctx.render(); }
function falha(e) { u.busy = false; u.erro = e.message || String(e); ctx.render(); }
async function ocupado(fn) { u.busy = true; u.erro = ''; ctx.render(); try { await fn(); } catch (e) { falha(e); } }

async function enviar(conta = contaLocal(), quieto = false) {
  if (!conta || ctx.isDemo() || enviando) return;
  enviando = true;
  try {
    const r = await enviarCopia(conta, ctx.getState());
    salvarContaLocal({ ...contaLocal(), ultimoEnvio: new Date().toISOString(), copiaDe: r.atualizadoEm, falhou: '' });
    if (!quieto) ctx.toast('Cópia guardada na nuvem');
  } catch (e) {
    if (e.status === 401) { salvarContaLocal(null); ctx.toast('Sua conexão com a conta venceu. Entre de novo em 👤 → Backup e app.', 6000); }
    else { salvarContaLocal({ ...contaLocal(), falhou: e.message }); if (!quieto) throw e; }
  } finally { enviando = false; }
}

async function depoisDeEntrar(conta, temBackup) {
  salvarContaLocal(conta);
  if (!temBackup) { await enviar(conta, true); return fim('Pronto! Seus dados estão guardados na nuvem.'); }
  if (!temDadosLocais(ctx.getState())) return trazer();
  u.restaurar = temBackup; u.busy = false; ctx.render();
}

async function trazer() {
  const r = await baixarCopia(contaLocal());
  u.restaurar = null;
  if (!r) return fim('A nuvem estava vazia.');
  ctx.setState(r.estado);
  salvarContaLocal({ ...contaLocal(), ultimoEnvio: r.atualizadoEm, copiaDe: r.atualizadoEm });
  fim('Seus dados voltaram! 🎉');
}

function lerForm(form) { return Object.fromEntries(new FormData(form)); }

async function onSubmit(e) {
  const form = e.target;
  const kind = form.dataset?.form || '';
  if (!kind.startsWith('nuvem-')) return;
  const f = lerForm(form);
  const senhasIguais = (a, b) => { if (a !== b) { u.erro = 'As duas senhas não estão iguais.'; ctx.render(); return false; } if (String(a).length < SENHA_MIN) { u.erro = `A senha precisa ter pelo menos ${SENHA_MIN} letras ou números.`; ctx.render(); return false; } return true; };
  if (kind === 'nuvem-criar') {
    u.email = f.email;
    if (!emailValido(f.email)) { u.erro = 'Confira o e-mail.'; return ctx.render(); }
    if (!senhasIguais(f.senha, f.senha2)) return;
    return ocupado(async () => {
      const { conta, codigo } = await criarConta(f.email, f.senha);
      salvarContaLocal(conta);
      u.codigo = codigo; u.depoisCodigo = 'enviar'; u.modo = null; u.busy = false; ctx.render();
    });
  }
  if (kind === 'nuvem-entrar') {
    u.email = f.email;
    return ocupado(async () => { const r = await entrarConta(f.email, f.senha); u.modo = null; await depoisDeEntrar(r.conta, r.temBackup); });
  }
  if (kind === 'nuvem-esqueci') {
    u.email = f.email;
    return ocupado(async () => { await pedirLink(f.email); u.enviado = true; fim(); });
  }
  if (kind === 'nuvem-senha') {
    if (!senhasIguais(f.nova, f.nova2)) return;
    return ocupado(async () => { await trocarSenha(contaLocal(), f.atual, f.nova); u.modo = null; fim('Senha trocada'); });
  }
  if (kind === 'nuvem-novo-codigo') {
    return ocupado(async () => { u.codigo = await novoCodigoRecuperacao(contaLocal(), f.senha); u.depoisCodigo = null; u.modo = null; fim(); });
  }
  if (kind === 'nuvem-apagar') {
    return ocupado(async () => { await apagarConta(contaLocal(), f.senha); salvarContaLocal(null); u.modo = null; fim('Conta apagada. Os dados deste celular continuam aqui.'); });
  }
  if (kind === 'nuvem-redefinir') {
    if (!senhasIguais(f.nova, f.nova2)) return;
    const cod = String(f.codigo || '').trim();
    if (cod && !codigoValido(cod)) { u.erro = 'O código tem 20 letras e números. Confira ou deixe em branco.'; return ctx.render(); }
    return ocupado(async () => {
      const local = contaLocal();
      const r = await redefinirSenha(u.link, f.nova, { codigo: cod || null, chaveCodigo: u.linkInfo.chaveCodigo, chaveLocal: local?.email === u.link.email ? local.chave : null });
      salvarContaLocal(r.conta);
      u.modo = null; u.link = null; u.linkInfo = null;
      if (r.codigo) { u.codigo = r.codigo; u.depoisCodigo = 'enviar'; u.busy = false; return ctx.render(); }
      if (!temDadosLocais(ctx.getState())) return trazer();
      await enviar(r.conta, true);
      fim('Senha nova salva');
    });
  }
}

async function onClick(e) {
  const el = e.target.closest('[data-act^="nuvem-"]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'nuvem-guardei') { const b = document.querySelector('[data-act="nuvem-codigo-ok"]'); if (b) b.disabled = !el.checked; return; }
  if (act === 'nuvem-olho') { const i = el.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; return; }
  e.preventDefault();
  switch (act) {
    case 'nuvem-modo': u.modo = el.dataset.v; u.erro = ''; u.enviado = false; return ctx.render();
    case 'nuvem-voltar': u.modo = null; u.erro = ''; u.enviado = false; u.link = null; u.linkInfo = null; return ctx.render();
    case 'nuvem-copiar-codigo':
      try { await navigator.clipboard.writeText(u.codigo); ctx.toast('Código copiado'); } catch { ctx.toast('Não consegui copiar. Tire um print.'); }
      return;
    case 'nuvem-codigo-ok': {
      const depois = u.depoisCodigo; u.codigo = null; u.depoisCodigo = null;
      if (depois === 'enviar') return ocupado(async () => { await enviar(contaLocal(), true); fim('Pronto! Seus dados estão guardados na nuvem.'); });
      return ctx.render();
    }
    case 'nuvem-enviar': return ocupado(async () => { await enviar(); fim(); });
    case 'nuvem-trazer': return ocupado(trazer);
    case 'nuvem-manter': return ocupado(async () => { u.restaurar = null; await enviar(contaLocal(), true); fim('Os dados deste celular foram para a nuvem.'); });
    case 'nuvem-sair': {
      const c = contaLocal();
      if (!confirm('Sair da conta neste celular? Seus dados continuam aqui e a cópia continua na nuvem.')) return;
      salvarContaLocal(null);
      api(c.url, 'sair', { sessao: c.sessao }).catch(() => {});
      return ctx.render();
    }
  }
}

/** Abre a tela de senha nova quando o app é aberto pelo link do e-mail. */
export function abrirLinkRedefinir(hash) {
  const link = lerLinkRedefinir(hash);
  if (!link) { ctx.toast('Esse link está incompleto. Peça outro em "Esqueci a senha".', 5000); return; }
  u.link = link; u.linkInfo = null; u.modo = 'redefinir'; u.erro = '';
  conferirLink(link).then((r) => { u.linkInfo = r; }).catch((e) => { u.linkInfo = { erro: e.message }; }).finally(() => ctx.render());
}

export function initConta(c) {
  ctx = c;
  document.addEventListener('click', onClick);
  // Link do e-mail aberto com o app já aberto nesta aba.
  window.addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#redefinir=')) return;
    const h = location.hash;
    abrirLinkRedefinir(h);
    location.hash = '#perfil/app';
  });
  document.addEventListener('submit', onSubmit);
  // Cópia automática: 20 s depois da última mudança, e na hora quando o app sai da tela.
  window.addEventListener('nutri:salvo', () => {
    if (!contaLocal() || ctx.isDemo()) return;
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; enviar(contaLocal(), true); }, 20000);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); timer = null; enviar(contaLocal(), true); }
  });
}
