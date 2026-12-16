// Servidor do app Nutri na Cloudflare (conta da própria pessoa).
// - /api/sync: o app do celular guarda e busca os dados (senha SYNC_SENHA).
// - /mcp/<MCP_SEGREDO>: conector para o Claude (ou ChatGPT, Le Chat...) conversar e ajustar o cardápio.
// - Convites: a dona tem um link de convite fixo (/api/convites); quem abre cria a conta
//   (/api/entrar) e recebe senha e conector próprios. Cada conta só vê os próprios dados.
import { mcp } from './mcp.js';
import { nuvem, limparNuvem } from './nuvem.js';
import { lerTudo, enfileirar, gravar } from './db.js';
import { healthOps } from '../../js/health.js';
import { estadoMinimo } from '../../js/privacidade.js';

const DIAS_SEM_USO = 90;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-max-age': '86400',
};

function igual(a, b) {
  // trim: a senha gravada pelo PowerShell pode vir com quebra de linha no fim.
  const x = new TextEncoder().encode(String(a || '').trim());
  const y = new TextEncoder().encode(String(b || '').trim());
  if (!x.length || x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

const json = (data, status = 200) => Response.json(data, { status, headers: CORS });

async function sha256(t) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(t || '').trim()));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function aleatorio(bytes) {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
// Sem letras que confundem (0/O, 1/I/L).
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function codigoConvite() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return [...b].map((x) => LETRAS[x % LETRAS.length]).join('');
}

/** Quem está chamando: { conta: null } = dona; { conta: id } = convidada; null = senha errada. */
async function quem(senha, env) {
  if (!senha) return null;
  if (env.SYNC_SENHA && igual(senha, env.SYNC_SENHA)) return { conta: null };
  const row = await env.DB.prepare('SELECT id FROM contas WHERE token_hash = ?').bind(await sha256(senha)).first().catch(() => null);
  return row ? { conta: row.id } : null;
}
const senhaDe = (req) => (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || req.headers.get('x-api-key') || '';

async function apagarConta(env, conta) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM contas WHERE id = ?').bind(conta),
    env.DB.prepare('DELETE FROM estado_conta WHERE conta = ?').bind(conta),
    env.DB.prepare('DELETE FROM ops_conta WHERE conta = ?').bind(conta),
  ]);
}

async function sync(req, env) {
  const q = await quem(senhaDe(req), env);
  if (!q) return json({ erro: 'senha' }, 401);
  if (q.conta) await env.DB.prepare('UPDATE contas SET visto_em = ? WHERE id = ?').bind(new Date().toISOString(), q.conta).run();
  if (req.method === 'GET') return json({ ...(await lerTudo(env, q.conta)), papel: q.conta ? 'convidada' : 'dona' });
  if (req.method === 'PUT') {
    let body;
    try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
    if (!body?.estado || typeof body.estado !== 'object' || !body.atualizadoEm) return json({ erro: 'faltou estado' }, 400);
    // Convidada: grava só o mínimo, mesmo que um app antigo mande tudo.
    const estado = q.conta ? estadoMinimo(body.estado, { hoje: new Date().toISOString().slice(0, 10) }) : body.estado;
    if (!(await gravar(env, q.conta, estado, body.atualizadoEm, body.opsAplicadas))) return json({ erro: 'desatualizado' }, 409);
    return json({ ok: true });
  }
  return json({ erro: 'método' }, 405);
}

// Dona do servidor. GET: link de convite atual (cria na primeira vez) e quem entrou.
// POST: troca o link (o antigo para de valer). DELETE ?conta=id tira uma pessoa; DELETE sem conta desliga o convite.
async function convites(req, env) {
  const q = await quem(senhaDe(req), env);
  if (!q) return json({ erro: 'senha' }, 401);
  if (q.conta) return json({ erro: 'só a dona do servidor convida' }, 403);
  const agora = new Date().toISOString();
  const lista = async () => {
    const atual = await env.DB.prepare('SELECT codigo, usos FROM convites WHERE ativo = 1 ORDER BY criado_em DESC').first();
    const contas = (await env.DB.prepare('SELECT id, nome, criada_em, visto_em FROM contas ORDER BY criada_em').all()).results;
    return json({ codigo: atual?.codigo || null, usos: atual?.usos || 0, contas });
  };
  const novo = async () => env.DB.batch([
    env.DB.prepare('UPDATE convites SET ativo = 0 WHERE ativo = 1'),
    env.DB.prepare('INSERT INTO convites (codigo, criado_em) VALUES (?, ?)').bind(codigoConvite(), agora),
  ]);
  if (req.method === 'GET') {
    const temAlgum = await env.DB.prepare('SELECT 1 AS x FROM convites LIMIT 1').first();
    if (!temAlgum) await novo();
    return lista();
  }
  if (req.method === 'POST') { await novo(); return lista(); }
  if (req.method === 'DELETE') {
    const conta = new URL(req.url).searchParams.get('conta');
    if (!conta) { await env.DB.prepare('UPDATE convites SET ativo = 0 WHERE ativo = 1').run(); return lista(); }
    await apagarConta(env, conta);
    return lista();
  }
  return json({ erro: 'método' }, 405);
}

// Pessoa convidada apaga a própria conta e todos os dados dela neste servidor.
async function minhaConta(req, env) {
  if (req.method !== 'DELETE') return json({ erro: 'método' }, 405);
  const q = await quem(senhaDe(req), env);
  if (!q) return json({ erro: 'senha' }, 401);
  if (!q.conta) return json({ erro: 'a dona não apaga a conta por aqui' }, 403);
  await apagarConta(env, q.conta);
  return json({ ok: true });
}

/** Apaga contas de convidadas sem uso há DIAS_SEM_USO dias (roda todo dia pelo cron). */
export async function limparParadas(env, agora = Date.now()) {
  const limite = new Date(agora - DIAS_SEM_USO * 864e5).toISOString();
  const velhas = (await env.DB.prepare('SELECT id FROM contas WHERE COALESCE(visto_em, criada_em) < ?').bind(limite).all()).results;
  for (const c of velhas) await apagarConta(env, c.id);
  return velhas.length;
}

// Pessoa convidada: usa o código do link para criar uma conta própria (senha do app + endereço do conector).
async function entrar(req, env) {
  if (req.method !== 'POST') return json({ erro: 'método' }, 405);
  let body;
  try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
  const codigo = String(body?.codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const nome = String(body?.nome || '').trim().slice(0, 40) || 'Convidada';
  if (codigo.length !== 8) return json({ erro: 'código' }, 400);
  const conv = await env.DB.prepare('SELECT codigo FROM convites WHERE codigo = ? AND ativo = 1').bind(codigo).first();
  if (!conv) return json({ erro: 'Esse convite não vale mais. Peça o link novo para quem te convidou.' }, 404);
  const id = crypto.randomUUID();
  const token = aleatorio(24);
  const segredo = aleatorio(18);
  const agora = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO contas (id, nome, token_hash, mcp, criada_em, visto_em) VALUES (?, ?, ?, ?, ?, ?)').bind(id, nome, await sha256(token), segredo, agora, agora),
    env.DB.prepare('UPDATE convites SET usos = usos + 1 WHERE codigo = ?').bind(codigo),
  ]);
  const origem = new URL(req.url).origin;
  return json({ ok: true, url: origem, token, mcp: `${origem}/mcp/${segredo}` });
}

// Treinos e passos do relógio, mandados pelo app "Health Webhook" do celular.
// Cabeçalho: authorization: Bearer <SYNC_SENHA>  (ou x-api-key: <SYNC_SENHA>)
async function saude(req, env) {
  if (req.method !== 'POST') return json({ erro: 'método' }, 405);
  const q = await quem(senhaDe(req), env);
  if (!q) return json({ erro: 'senha' }, 401);
  let body;
  try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
  const ops = healthOps(body);
  for (const op of ops) await enfileirar(env, op, q.conta);
  return json({ ok: true, recebidos: ops.length });
}

export default {
  async scheduled(_ev, env) { await limparParadas(env); await limparNuvem(env); },
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS' && url.pathname.startsWith('/api/')) return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/api/sync') return sync(req, env);
    if (url.pathname === '/api/saude') return saude(req, env);
    if (url.pathname === '/api/convites') return convites(req, env);
    if (url.pathname === '/api/entrar') return entrar(req, env);
    if (url.pathname === '/api/minha-conta') return minhaConta(req, env);
    if (url.pathname.startsWith('/api/conta/')) return (await nuvem(req, env)) || new Response('Não encontrado', { status: 404 });
    const m = url.pathname.match(/^\/mcp\/([^/]+)\/?$/);
    if (m) {
      if (env.MCP_SEGREDO && igual(m[1], env.MCP_SEGREDO)) return mcp(req, env);
      const conta = await env.DB.prepare('SELECT id FROM contas WHERE mcp = ?').bind(m[1]).first().catch(() => null);
      if (!conta) return new Response('Não encontrado', { status: 404 });
      return mcp(req, env, conta.id);
    }
    if (url.pathname === '/') return new Response('Servidor do Nutri funcionando. O app fica no GitHub Pages.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return new Response('Não encontrado', { status: 404 });
  },
};
