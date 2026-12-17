// Servidor do app Nutri na Cloudflare (conta da própria pessoa).
// - /api/sync: o app do celular guarda e busca os dados (senha SYNC_SENHA).
// - /mcp/<MCP_SEGREDO>: conector para o Claude (ou ChatGPT, Le Chat...) conversar e ajustar o cardápio.
// - Qualquer pessoa com o app cria a própria conexão (/api/entrar) e recebe senha e conector
//   próprios, com limites por IP/dia e por conta/dia. A dona só abre/fecha para pessoas novas (/api/convites).
//   Cada conta só vê os próprios dados, gravados trancados (servidor/src/cofre.js): no banco, só o nome fica legível.
import { mcp } from './mcp.js';
import { nuvem, limparNuvem } from './nuvem.js';
import { casa, limparCasas } from './casa.js';
import { lerTudo, enfileirar, gravar } from './db.js';
import { novaChave, abrirChave, trancar } from './cofre.js';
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
// Limites para o plano grátis da Cloudflare não estourar (contagem por dia, em UTC).
export const LIMITES = { contasPorIp: 3, contasPorDia: 100, contasMax: 1000, pedidosPorConta: 3000 };
const hojeUtc = () => new Date().toISOString().slice(0, 10);
/** Soma 1 no contador do dia; devolve false se passou do máximo. */
async function contar(env, chave, max) {
  const dia = hojeUtc();
  const row = await env.DB.prepare(`INSERT INTO limites (chave, dia, n) VALUES (?, ?, 1)
    ON CONFLICT(chave) DO UPDATE SET n = CASE WHEN dia = excluded.dia THEN n + 1 ELSE 1 END, dia = excluded.dia
    RETURNING n`).bind(chave, dia).first();
  return (row?.n || 1) <= max;
}
const aberto = async (env) => ((await env.DB.prepare("SELECT valor FROM config WHERE chave = 'aberto'").first())?.valor ?? '1') !== '0';

/** Quem está chamando: { conta: null } = dona; { conta: id } = convidada; null = senha errada. */
async function quem(senha, env) {
  if (!senha) return null;
  if (env.SYNC_SENHA && igual(senha, env.SYNC_SENHA)) return { conta: null };
  const row = await env.DB.prepare('SELECT id, mcp FROM contas WHERE token_hash = ?').bind(await sha256(senha)).first().catch(() => null);
  if (!row) return null;
  return { conta: row.id, chave: await chaveDaConta(env, row, { token: senha }) };
}

/**
 * Chave do cofre da pessoa, aberta com a senha do app (token) ou com o segredo do conector (mcp).
 * Conta de antes do cofre: cria a chave na primeira vez que o app dela sincroniza, tranca o que
 * já estava gravado e troca o segredo do conector guardado pelo hash dele.
 */
async function chaveDaConta(env, row, { token, mcp }) {
  const ch = await env.DB.prepare('SELECT chave_token, chave_mcp FROM contas_chaves WHERE conta = ?').bind(row.id).first();
  if (ch) return abrirChave(token ? ch.chave_token : ch.chave_mcp, token || mcp);
  if (!token || String(row.mcp).startsWith('h:')) return null;
  const { chave, embrulhos } = await novaChave(token, row.mcp);
  const tudo = await lerTudo(env, row.id);
  const stmts = [
    env.DB.prepare('INSERT INTO contas_chaves (conta, chave_token, chave_mcp) VALUES (?, ?, ?)').bind(row.id, embrulhos[0], embrulhos[1]),
    env.DB.prepare('UPDATE contas SET mcp = ? WHERE id = ?').bind('h:' + await sha256(row.mcp), row.id),
  ];
  if (tudo.estado) stmts.push(env.DB.prepare('UPDATE estado_conta SET json = ? WHERE conta = ?').bind(await trancar(chave, tudo.estado), row.id));
  for (const o of tudo.ops) stmts.push(env.DB.prepare('UPDATE ops_conta SET json = ? WHERE id = ?').bind(await trancar(chave, o.op), o.id));
  await env.DB.batch(stmts);
  return chave;
}
const senhaDe = (req) => (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || req.headers.get('x-api-key') || '';

async function apagarConta(env, conta) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM contas WHERE id = ?').bind(conta),
    env.DB.prepare('DELETE FROM contas_chaves WHERE conta = ?').bind(conta),
    env.DB.prepare('DELETE FROM estado_conta WHERE conta = ?').bind(conta),
    env.DB.prepare('DELETE FROM ops_conta WHERE conta = ?').bind(conta),
  ]);
}

async function sync(req, env) {
  const q = await quem(senhaDe(req), env);
  if (!q) return json({ erro: 'senha' }, 401);
  if (q.conta) {
    if (!(await contar(env, `conta:${q.conta}`, LIMITES.pedidosPorConta))) return json({ erro: 'limite do dia' }, 429);
    await env.DB.prepare('UPDATE contas SET visto_em = ? WHERE id = ?').bind(new Date().toISOString(), q.conta).run();
  }
  if (req.method === 'GET') return json({ ...(await lerTudo(env, q.conta, q.chave)), papel: q.conta ? 'convidada' : 'dona' });
  if (req.method === 'PUT') {
    let body;
    try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
    if (!body?.estado || typeof body.estado !== 'object' || !body.atualizadoEm) return json({ erro: 'faltou estado' }, 400);
    // Convidada: grava só o mínimo, mesmo que um app antigo mande tudo.
    const estado = q.conta ? estadoMinimo(body.estado, { hoje: new Date().toISOString().slice(0, 10) }) : body.estado;
    // Exame de sangue nunca fica no servidor (dado de saúde sensível), nem da dona.
    delete estado.exames;
    if (!(await gravar(env, q.conta, estado, body.atualizadoEm, body.opsAplicadas, q.chave))) return json({ erro: 'desatualizado' }, 409);
    return json({ ok: true });
  }
  return json({ erro: 'método' }, 405);
}

// Dona do servidor: GET mostra se está aberto para pessoas novas; POST {aberto} abre/fecha.
// Ela não vê quem usa: a lista de pessoas não sai do servidor.
async function convites(req, env) {
  const q = await quem(senhaDe(req), env);
  if (!q) return json({ erro: 'senha' }, 401);
  if (q.conta) return json({ erro: 'só a dona do servidor' }, 403);
  const lista = async () => json({ aberto: await aberto(env), limites: LIMITES });
  if (req.method === 'GET') return lista();
  if (req.method === 'POST') {
    let body = {};
    try { body = await req.json(); } catch { /* sem corpo */ }
    await env.DB.prepare("INSERT INTO config (chave, valor) VALUES ('aberto', ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor").bind(body.aberto === false ? '0' : '1').run();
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

// Qualquer pessoa com o app cria a própria conexão (senha do app + endereço do conector).
async function entrar(req, env) {
  if (req.method !== 'POST') return json({ erro: 'método' }, 405);
  let body;
  try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
  if (!body?.aceite) return json({ erro: 'Para conectar, é preciso concordar com o que vai para o servidor.' }, 400);
  if (!(await aberto(env))) return json({ erro: 'O nutri na IA não está aceitando pessoas novas agora. Você pode usar o copiar e colar na aba Nutri.' }, 403);
  const total = (await env.DB.prepare('SELECT COUNT(*) AS n FROM contas').first())?.n || 0;
  if (total >= LIMITES.contasMax) return json({ erro: 'As vagas do nutri na IA acabaram por enquanto. Você pode usar o copiar e colar na aba Nutri.' }, 403);
  const ip = req.headers.get('cf-connecting-ip') || 'sem-ip';
  if (!(await contar(env, `ip:${await sha256(ip)}`, LIMITES.contasPorIp)) || !(await contar(env, 'contas-dia', LIMITES.contasPorDia))) {
    return json({ erro: 'Muitas conexões criadas hoje. Tente de novo amanhã.' }, 429);
  }
  const nome = String(body?.nome || '').trim().slice(0, 40) || 'Sem nome';
  const id = crypto.randomUUID();
  const token = aleatorio(24);
  const segredo = aleatorio(18);
  const agora = new Date().toISOString();
  const { embrulhos } = await novaChave(token, segredo);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO contas (id, nome, token_hash, mcp, criada_em, visto_em) VALUES (?, ?, ?, ?, ?, ?)').bind(id, nome, await sha256(token), 'h:' + await sha256(segredo), agora, agora),
    env.DB.prepare('INSERT INTO contas_chaves (conta, chave_token, chave_mcp) VALUES (?, ?, ?)').bind(id, embrulhos[0], embrulhos[1]),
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
  if (q.conta && !(await contar(env, `conta:${q.conta}`, LIMITES.pedidosPorConta))) return json({ erro: 'limite do dia' }, 429);
  let body;
  try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
  const ops = healthOps(body);
  for (const op of ops) await enfileirar(env, op, q.conta, q.chave);
  return json({ ok: true, recebidos: ops.length });
}

export default {
  async scheduled(_ev, env) { await limparParadas(env); await limparNuvem(env); await limparCasas(env); },
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS' && url.pathname.startsWith('/api/')) return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/api/sync') return sync(req, env);
    if (url.pathname === '/api/saude') return saude(req, env);
    if (url.pathname === '/api/convites') return convites(req, env);
    if (url.pathname === '/api/entrar') return entrar(req, env);
    if (url.pathname === '/api/minha-conta') return minhaConta(req, env);
    if (url.pathname === '/api/casa') return casa(req, env);
    if (url.pathname.startsWith('/api/conta/')) return (await nuvem(req, env)) || new Response('Não encontrado', { status: 404 });
    const m = url.pathname.match(/^\/mcp\/([^/]+)\/?$/);
    if (m) {
      if (env.MCP_SEGREDO && igual(m[1], env.MCP_SEGREDO)) return mcp(req, env);
      const conta = await env.DB.prepare('SELECT id, mcp FROM contas WHERE mcp = ? OR mcp = ?').bind('h:' + await sha256(m[1]), m[1]).first().catch(() => null);
      if (!conta) return new Response('Não encontrado', { status: 404 });
      if (!(await contar(env, `conta:${conta.id}`, LIMITES.pedidosPorConta))) return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Limite de uso do dia atingido. Volte amanhã.' } }, { status: 429 });
      return mcp(req, env, conta.id, await chaveDaConta(env, conta, { mcp: m[1] }));
    }
    if (url.pathname === '/') return new Response('Servidor do Nutri funcionando. O app fica no GitHub Pages.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return new Response('Não encontrado', { status: 404 });
  },
};
