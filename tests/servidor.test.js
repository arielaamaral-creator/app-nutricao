import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { limparParadas, LIMITES } from '../servidor/src/worker.js';

// D1 de mentira em cima do SQLite do Node.
function fakeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../servidor/schema.sql', import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  return { db, prepare: (sql) => stmt(sql), batch: async (list) => { for (const s of list) await s.run(); return []; } };
}

const ORIGEM = 'https://nutri.exemplo.workers.dev';
const env = { DB: fakeD1(), SYNC_SENHA: 'senha-da-dona', MCP_SEGREDO: 'segredo-dona' };
let ipN = 0;
const call = async (path, { method = 'GET', senha, body, ip } = {}) => {
  const res = await worker.fetch(new Request(ORIGEM + path, {
    method, headers: { 'cf-connecting-ip': ip || `10.0.0.${++ipN}`, ...(senha ? { authorization: `Bearer ${senha}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }), env);
  return { status: res.status, json: res.status === 202 ? null : await res.json().catch(() => null) };
};
const rpc = (segredo, method, params = {}) => call(`/mcp/${segredo}`, { method: 'POST', body: { jsonrpc: '2.0', id: 1, method, params } });
const entrar = (nome, ip) => call('/api/entrar', { method: 'POST', body: { nome, aceite: true }, ip });

test('qualquer pessoa conecta sem convite e cada uma vê só os próprios dados', async () => {
  assert.equal((await call('/api/entrar', { method: 'POST', body: { nome: 'Sem aceite' } })).status, 400);
  const r = await entrar('Amiga');
  assert.equal(r.status, 200);
  assert.equal(r.json.url, ORIGEM);
  assert.ok(r.json.mcp.startsWith(`${ORIGEM}/mcp/`));
  const r2 = await entrar('Prima');
  assert.notEqual(r2.json.token, r.json.token);

  const t = r.json.token;
  await call('/api/sync', { method: 'PUT', senha: 'senha-da-dona', body: { estado: { quem: 'dona' }, atualizadoEm: '2026-12-16T10:00:00Z' } });
  await call('/api/sync', { method: 'PUT', senha: t, body: { estado: { profile: { nome: 'amiga' } }, atualizadoEm: '2026-12-16T10:00:00Z' } });
  const dona = (await call('/api/sync', { senha: 'senha-da-dona' })).json;
  const amiga = (await call('/api/sync', { senha: t })).json;
  assert.equal(dona.estado.quem, 'dona'); assert.equal(dona.papel, 'dona');
  assert.equal(amiga.estado.profile.nome, 'amiga'); assert.equal(amiga.papel, 'convidada');

  // Só a dona vê o painel.
  assert.equal((await call('/api/convites', { senha: t })).status, 403);
  assert.equal((await call('/api/convites', { senha: 'errada' })).status, 401);

  // O conector da amiga grava na fila dela, não na da dona.
  const segredo = r.json.mcp.split('/mcp/')[1];
  const w = await rpc(segredo, 'tools/call', { name: 'registrar_agua', arguments: { valor: 300 } });
  assert.match(w.json.result.content[0].text, /300 ml/);
  assert.equal((await call('/api/sync', { senha: t })).json.ops.length, 1);
  assert.equal((await call('/api/sync', { senha: 'senha-da-dona' })).json.ops.length, 0);
  assert.equal((await rpc('nao-existe', 'ping')).status, 404);
  assert.equal((await rpc('segredo-dona', 'ping')).status, 200);

  // Relógio (Health Webhook) com a senha da amiga.
  const s = await call('/api/saude', { method: 'POST', senha: t, body: { steps: [{ start_time: '2026-12-16T09:00:00Z', count: 1200 }] } });
  assert.equal(s.json.recebidos, 1);

  // No banco, só o nome é legível: o resumo e a fila ficam trancados, e o conector fica só como hash.
  const db = env.DB.db;
  const conta = db.prepare("SELECT * FROM contas WHERE nome = 'Amiga'").get();
  assert.ok(conta.mcp.startsWith('h:')); assert.ok(!conta.mcp.includes(segredo));
  const gravado = db.prepare('SELECT json FROM estado_conta WHERE conta = ?').get(conta.id).json;
  assert.ok(gravado.startsWith('c1:')); assert.ok(!gravado.includes('amiga'));
  for (const o of db.prepare('SELECT json FROM ops_conta WHERE conta = ?').all(conta.id)) assert.ok(o.json.startsWith('c1:'));
  // O conector abre o cofre dela e vê os dados.
  const sit = await rpc(segredo, 'tools/call', { name: 'ver_situacao', arguments: {} });
  assert.equal(sit.status, 200); assert.ok(!sit.json.error);

  // A dona só abre/fecha para pessoas novas: não vê quem usa.
  const lista = (await call('/api/convites', { senha: 'senha-da-dona' })).json;
  assert.equal(lista.aberto, true);
  assert.equal(lista.contas, undefined);
  assert.equal((await call('/api/minha-conta', { method: 'DELETE', senha: t })).status, 200);
  assert.equal((await call('/api/sync', { senha: t })).status, 401);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM contas_chaves WHERE conta = ?').get(conta.id).n, 0);
  assert.equal((await call('/api/sync', { senha: r2.json.token })).status, 200);
  const fechado = (await call('/api/convites', { method: 'POST', senha: 'senha-da-dona', body: { aberto: false } })).json;
  assert.equal(fechado.aberto, false);
  assert.equal((await entrar('Nova')).status, 403);
  assert.equal((await call('/api/sync', { senha: r2.json.token })).status, 200, 'quem já entrou continua');
  await call('/api/convites', { method: 'POST', senha: 'senha-da-dona', body: { aberto: true } });
  assert.equal((await entrar('Nova')).status, 200);
});

test('limites: contas por internet por dia e pedidos por conta', async () => {
  const ip = '200.1.2.3';
  for (let i = 0; i < LIMITES.contasPorIp; i++) assert.equal((await entrar(`P${i}`, ip)).status, 200);
  assert.equal((await entrar('Demais', ip)).status, 429);
  assert.equal((await entrar('Outra rede', '200.9.9.9')).status, 200);

  const { json: r } = await entrar('Gastona');
  const max = LIMITES.pedidosPorConta;
  LIMITES.pedidosPorConta = 3;
  try {
    for (let i = 0; i < 3; i++) assert.equal((await call("/api/sync", { senha: r.token })).status, 200);
    assert.equal((await call('/api/sync', { senha: r.token })).status, 429);
    assert.equal((await call('/api/sync', { senha: 'senha-da-dona' })).status, 200, 'a dona não tem limite');
  } finally { LIMITES.pedidosPorConta = max; }
});

test('convidada: servidor guarda só o mínimo, ela apaga a conta e contas paradas somem', async () => {
  const { json: r } = await entrar('Bia');
  await call('/api/sync', { method: 'PUT', senha: r.token, body: { estado: { profile: { nome: 'Bia', foto: 'F' }, fotosCorpo: [1], ciclo: {}, prefs: {} }, atualizadoEm: '2026-12-16T11:00:00Z' } });
  const e = (await call('/api/sync', { senha: r.token })).json.estado;
  assert.equal(e.profile.foto, undefined); assert.equal(e.fotosCorpo, undefined); assert.equal(e.ciclo, undefined);
  assert.equal((await call('/api/minha-conta', { method: 'DELETE', senha: 'senha-da-dona' })).status, 403);
  assert.equal((await call('/api/minha-conta', { method: 'DELETE', senha: r.token })).status, 200);
  assert.equal((await call('/api/sync', { senha: r.token })).status, 401);

  const { json: r2 } = await entrar('Parada');
  assert.equal(await limparParadas(env, Date.now() + 89 * 864e5), 0);
  assert.ok(await limparParadas(env, Date.now() + 91 * 864e5) >= 1);
  assert.equal((await call('/api/sync', { senha: r2.token })).status, 401);
});

test('conta de antes do cofre: tranca tudo na primeira sincronização do app', async () => {
  const db = env.DB.db;
  db.prepare("INSERT INTO contas (id, nome, token_hash, mcp, criada_em, visto_em) VALUES ('velha', 'Velha', ?, 'seg-velho', '2026-12-16', '2026-12-16')")
    .run((await import('node:crypto')).createHash('sha256').update('tok-velho').digest('hex'));
  db.prepare("INSERT INTO estado_conta (conta, json, atualizado_em) VALUES ('velha', ?, '2026-12-16T10:00:00Z')").run(JSON.stringify({ profile: { nome: 'Velha' } }));
  // Conector antigo funciona antes da migração (grava na fila sem tranca).
  assert.equal((await rpc('seg-velho', 'tools/call', { name: 'registrar_agua', arguments: { valor: 200 } })).status, 200);
  const r = (await call('/api/sync', { senha: 'tok-velho' })).json;
  assert.equal(r.estado.profile.nome, 'Velha'); assert.equal(r.ops.length, 1);
  assert.ok(db.prepare("SELECT json FROM estado_conta WHERE conta = 'velha'").get().json.startsWith('c1:'));
  assert.ok(db.prepare("SELECT json FROM ops_conta WHERE conta = 'velha'").get().json.startsWith('c1:'));
  assert.ok(db.prepare("SELECT mcp FROM contas WHERE id = 'velha'").get().mcp.startsWith('h:'));
  // Depois: o mesmo conector continua funcionando, agora pelo cofre.
  const w = await rpc('seg-velho', 'tools/call', { name: 'registrar_agua', arguments: { valor: 100 } });
  assert.match(w.json.result.content[0].text, /100 ml/);
  assert.equal((await call('/api/sync', { senha: 'tok-velho' })).json.ops.length, 2);
});
