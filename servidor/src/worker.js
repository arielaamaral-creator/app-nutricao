// Servidor do app Nutri na Cloudflare (conta da própria pessoa).
// - /api/sync: o app do celular guarda e busca os dados (senha SYNC_SENHA).
// - /mcp/<MCP_SEGREDO>: conector para o Claude conversar e ajustar o cardápio.
import { mcp } from './mcp.js';
import { lerTudo, enfileirar } from './db.js';
import { healthOps } from '../../js/health.js';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, OPTIONS',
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

async function sync(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const auth = req.headers.get('authorization') || '';
  if (!env.SYNC_SENHA || !igual(auth.replace(/^Bearer\s+/i, ''), env.SYNC_SENHA)) return json({ erro: 'senha' }, 401);
  if (req.method === 'GET') return json(await lerTudo(env));
  if (req.method === 'PUT') {
    let body;
    try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
    if (!body?.estado || typeof body.estado !== 'object' || !body.atualizadoEm) return json({ erro: 'faltou estado' }, 400);
    const atual = await env.DB.prepare('SELECT atualizado_em FROM estado WHERE id = 1').first();
    if (atual && atual.atualizado_em > body.atualizadoEm) return json({ erro: 'desatualizado' }, 409);
    const stmts = [env.DB.prepare('INSERT INTO estado (id, json, atualizado_em) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json, atualizado_em = excluded.atualizado_em')
      .bind(JSON.stringify(body.estado), body.atualizadoEm)];
    for (const id of (body.opsAplicadas || []).slice(0, 200)) stmts.push(env.DB.prepare('DELETE FROM ops WHERE id = ?').bind(String(id)));
    await env.DB.batch(stmts);
    return json({ ok: true });
  }
  return json({ erro: 'método' }, 405);
}

// Treinos e passos do relógio, mandados pelo app "Health Webhook" do celular.
// Cabeçalho: authorization: Bearer <SYNC_SENHA>  (ou x-api-key: <SYNC_SENHA>)
async function saude(req, env) {
  if (req.method !== 'POST') return json({ erro: 'método' }, 405);
  const auth = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || req.headers.get('x-api-key') || '';
  if (!env.SYNC_SENHA || !igual(auth, env.SYNC_SENHA)) return json({ erro: 'senha' }, 401);
  let body;
  try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
  const ops = healthOps(body);
  for (const op of ops) await enfileirar(env, op);
  return json({ ok: true, recebidos: ops.length });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/sync') return sync(req, env);
    if (url.pathname === '/api/saude') return saude(req, env);
    const m = url.pathname.match(/^\/mcp\/([^/]+)\/?$/);
    if (m) {
      if (!env.MCP_SEGREDO || !igual(m[1], env.MCP_SEGREDO)) return new Response('Não encontrado', { status: 404 });
      return mcp(req, env);
    }
    if (url.pathname === '/') return new Response('Servidor do Nutri funcionando. O app fica no GitHub Pages.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return new Response('Não encontrado', { status: 404 });
  },
};
