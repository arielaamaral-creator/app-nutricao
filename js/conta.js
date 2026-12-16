// Conta com e-mail e senha: guarda uma cópia TRANCADA dos dados no servidor para recuperar no
// celular novo. A tranca acontece aqui no aparelho; o servidor nunca recebe a senha nem
// consegue abrir o arquivo (servidor/src/nuvem.js).
//
// Como funciona:
//  - Da senha + e-mail sai (PBKDF2, 310 mil voltas) uma "prova" (vai para o servidor, que guarda
//    só um resumo dela) e uma chave de tranca (fica no aparelho).
//  - Os dados são trancados com uma chave aleatória (AES-GCM 256). Essa chave vai para o
//    servidor trancada duas vezes: pela senha e pelo código de recuperação.
//  - Esqueceu a senha: o link do e-mail deixa criar senha nova. Com o código de recuperação
//    (ou com os dados ainda neste aparelho) nada se perde.

export const SERVIDOR_PADRAO = 'https://nutri.ariela-amaral.workers.dev';
const KEY = 'nutri:conta';
const VOLTAS = 310000;
const VOLTAS_CODIGO = 100000;
const enc = new TextEncoder();
const dec = new TextDecoder();

// ---------- base64url ----------
export function b64(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64(s) {
  const t = atob(String(s).replace(/-/g, '+').replace(/_/g, '/'));
  const u = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
  return u;
}

export const normEmail = (e) => String(e || '').trim().toLowerCase();
export const emailValido = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(normEmail(e));

// ---------- chaves ----------
async function pbkdf2(segredo, sal, voltas, bits) {
  const base = await crypto.subtle.importKey('raw', enc.encode(segredo), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(sal), iterations: voltas }, base, bits));
}
const aesKey = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

/** Da senha saem a prova (vai ao servidor) e a chave que tranca a chave dos dados (fica aqui). */
export async function chavesDaSenha(email, senha, voltas = VOLTAS) {
  const bits = await pbkdf2(String(senha), `nutri-de-bolso|${normEmail(email)}`, voltas, 512);
  return { prova: b64(bits.slice(0, 32)), tranca: bits.slice(32) };
}

// Código de recuperação: 20 letras/números sem os que confundem (0/O, 1/I/L), em 4 blocos.
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function novoCodigo() {
  const b = crypto.getRandomValues(new Uint8Array(20));
  const s = [...b].map((x) => LETRAS[x % LETRAS.length]).join('');
  return s.match(/.{5}/g).join('-');
}
export const limparCodigo = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const codigoValido = (c) => limparCodigo(c).length === 20;
async function trancaDoCodigo(email, codigo, voltas = VOLTAS_CODIGO) {
  return pbkdf2(limparCodigo(codigo), `nutri-codigo|${normEmail(email)}`, voltas, 256);
}

async function trancar(raw, dados) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(raw), dados);
  return `v1.${b64(iv)}.${b64(ct)}`;
}
async function destrancar(raw, texto) {
  const [v, iv, ct] = String(texto || '').split('.');
  if (v !== 'v1' || !iv || !ct) throw new Error('formato');
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await aesKey(raw), unb64(ct)));
}

export const novaChaveDados = () => crypto.getRandomValues(new Uint8Array(32));
export const trancarChave = (tranca, chave) => trancar(tranca, chave);
export async function abrirChave(tranca, chaveTrancada) {
  try { return await destrancar(tranca, chaveTrancada); } catch { throw new Error('Não consegui abrir a cópia com essa senha.'); }
}
export async function chaveDoCodigo(email, codigo, chaveCodigo, voltas) {
  try { return await destrancar(await trancaDoCodigo(email, codigo, voltas), chaveCodigo); } catch { throw new Error('Esse código de recuperação não confere.'); }
}
export async function trancarComCodigo(email, codigo, chave, voltas) { return trancar(await trancaDoCodigo(email, codigo, voltas), chave); }

// ---------- o arquivo de dados ----------
async function comprimir(bytes) {
  if (typeof CompressionStream === 'undefined') return { z: 'n', bytes };
  const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return { z: 'g', bytes: new Uint8Array(await new Response(s).arrayBuffer()) };
}
async function descomprimir(z, bytes) {
  if (z === 'n') return bytes;
  const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
/** Estado do app → texto trancado ("g." + v1.iv.dados). */
export async function trancarDados(chave, estado) {
  const { z, bytes } = await comprimir(enc.encode(JSON.stringify(estado)));
  return `${z}.${await trancar(chave, bytes)}`;
}
export async function abrirDados(chave, texto) {
  const i = String(texto).indexOf('.');
  const z = texto.slice(0, i);
  let bytes;
  try { bytes = await destrancar(chave, texto.slice(i + 1)); } catch { throw new Error('Não consegui abrir a cópia da nuvem.'); }
  return JSON.parse(dec.decode(await descomprimir(z, bytes)));
}

// O que vai na cópia: tudo, menos segredos do Strava e a conversa do chat pago (igual ao backup em arquivo).
export function estadoParaCopia(state) {
  const o = { ...state };
  delete o.chat;
  if (state.strava) o.strava = { clientId: state.strava.clientId };
  return o;
}
const cheio = (v) => v != null && v !== '' && v !== false && v !== 0 && !(Array.isArray(v) && !v.length) && !(typeof v === 'object' && !Array.isArray(v) && !Object.values(v).some(cheio));
// O app cria o dia de hoje vazio só de abrir: conta só o que a pessoa registrou de fato.
export const temDadosLocais = (s) => !!(s?.profile?.nome || s?.assessments?.length || s?.checkins?.length || Object.values(s?.days || {}).some(({ date, tipo, ...d }) => cheio(d)));

// ---------- sessão guardada neste aparelho ----------
export function contaLocal() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
export function salvarContaLocal(c) {
  if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY);
}

// ---------- chamadas ao servidor ----------
export async function api(url, rota, { method = 'POST', body, sessao } = {}) {
  let res;
  try {
    res = await fetch(`${url.replace(/\/+$/, '')}/api/conta/${rota}`, {
      method,
      headers: { ...(sessao ? { authorization: `Bearer ${sessao}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new Error('Sem internet ou servidor fora do ar. Tente de novo.'); }
  const j = await res.json().catch(() => ({}));
  if (res.status === 404) throw new Error('O servidor ainda não tem contas. Ele precisa ser atualizado.');
  if (!res.ok) { const e = new Error(j.erro === 'sessão' ? 'Sua conexão com a conta venceu. Entre de novo.' : j.erro === 'grande' ? 'Seus dados passaram do limite da nuvem (12 MB). Use o backup em arquivo.' : (j.erro || `Servidor respondeu ${res.status}.`)); e.status = res.status; throw e; }
  return j;
}

/** Cria a conta. Devolve { conta (para salvar aqui), codigo (mostrar uma vez) }. */
export async function criarConta(email, senha, url = SERVIDOR_PADRAO, voltas) {
  email = normEmail(email);
  const { prova, tranca } = await chavesDaSenha(email, senha, voltas);
  const chave = novaChaveDados();
  const codigo = novoCodigo();
  const r = await api(url, 'criar', { body: { email, prova, chaveSenha: await trancarChave(tranca, chave), chaveCodigo: await trancarComCodigo(email, codigo, chave, voltas) } });
  return { conta: { url, email, sessao: r.sessao, chave: b64(chave) }, codigo };
}

/** Entra. Devolve { conta, temBackup (data ou null) }. */
export async function entrarConta(email, senha, url = SERVIDOR_PADRAO, voltas) {
  email = normEmail(email);
  const { prova, tranca } = await chavesDaSenha(email, senha, voltas);
  const r = await api(url, 'entrar', { body: { email, prova } });
  const chave = await abrirChave(tranca, r.chaveSenha);
  return { conta: { url, email, sessao: r.sessao, chave: b64(chave) }, temBackup: r.temBackup };
}

export async function enviarCopia(conta, state) {
  const atualizadoEm = state.atualizadoEm || new Date().toISOString();
  const dados = await trancarDados(unb64(conta.chave), estadoParaCopia(state));
  await api(conta.url, 'backup', { method: 'PUT', sessao: conta.sessao, body: { dados, atualizadoEm } });
  return { atualizadoEm, tamanho: dados.length };
}

export async function baixarCopia(conta) {
  const r = await api(conta.url, 'backup', { method: 'GET', sessao: conta.sessao });
  if (!r.dados) return null;
  return { estado: await abrirDados(unb64(conta.chave), r.dados), atualizadoEm: r.atualizadoEm };
}

export async function trocarSenha(conta, senhaAtual, senhaNova, voltas) {
  const atual = await chavesDaSenha(conta.email, senhaAtual, voltas);
  const nova = await chavesDaSenha(conta.email, senhaNova, voltas);
  await api(conta.url, 'senha', { sessao: conta.sessao, body: { provaAtual: atual.prova, prova: nova.prova, chaveSenha: await trancarChave(nova.tranca, unb64(conta.chave)) } });
}

export async function apagarConta(conta, senha, voltas) {
  const { prova } = await chavesDaSenha(conta.email, senha, voltas);
  await api(conta.url, 'apagar', { sessao: conta.sessao, body: { prova } });
}

/** Gera um código de recuperação novo (o antigo para de valer). */
export async function novoCodigoRecuperacao(conta, senha, voltas) {
  const { prova } = await chavesDaSenha(conta.email, senha, voltas);
  const codigo = novoCodigo();
  await api(conta.url, 'codigo', { sessao: conta.sessao, body: { prova, chaveCodigo: await trancarComCodigo(conta.email, codigo, unb64(conta.chave), voltas) } });
  return codigo;
}

export const pedirLink = (email, url = SERVIDOR_PADRAO) => api(url, 'esqueci', { body: { email: normEmail(email) } });

/** Link do e-mail: #redefinir=<base64url {u, e, t}>. */
export function lerLinkRedefinir(hash) {
  const m = String(hash || '').match(/redefinir=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const d = JSON.parse(dec.decode(unb64(m[1])));
    if (!/^https:\/\//.test(d.u) || !d.e || !d.t) return null;
    return { url: d.u.replace(/\/+$/, ''), email: normEmail(d.e), token: d.t };
  } catch { return null; }
}

export const conferirLink = (link) => api(link.url, 'redefinir', { body: { email: link.email, token: link.token } });

/**
 * Cria a senha nova pelo link do e-mail.
 * A chave dos dados vem (nesta ordem): do código de recuperação, da sessão guardada neste
 * aparelho (mesmo e-mail) ou, sem nenhum dos dois, é criada uma nova (a cópia antiga é apagada).
 * Devolve { conta, codigo (novo, se precisou criar), manteve (a cópia antiga continua valendo) }.
 */
export async function redefinirSenha(link, senhaNova, { codigo, chaveCodigo, chaveLocal } = {}, voltas) {
  let chave = null;
  if (codigo) chave = await chaveDoCodigo(link.email, codigo, chaveCodigo, voltas);
  else if (chaveLocal) chave = unb64(chaveLocal);
  const novaChave = !chave;
  if (novaChave) chave = novaChaveDados();
  const nova = await chavesDaSenha(link.email, senhaNova, voltas);
  const codigoNovo = novaChave ? novoCodigo() : null;
  const r = await api(link.url, 'redefinir', {
    body: {
      email: link.email, token: link.token, prova: nova.prova,
      chaveSenha: await trancarChave(nova.tranca, chave),
      ...(novaChave ? { chaveCodigo: await trancarComCodigo(link.email, codigoNovo, chave, voltas), novaChave: true } : {}),
    },
  });
  return { conta: { url: link.url, email: link.email, sessao: r.sessao, chave: b64(chave) }, codigo: codigoNovo, manteve: !novaChave };
}
