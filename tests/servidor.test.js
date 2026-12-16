import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { limparParadas } from '../servidor/src/worker.js';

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
  return { prepare: (sql) => stmt(sql), batch: async (list) => { for (const s of list) await s.run(); return []; } };
}

const ORIGEM = 'https://nutri.exemplo.workers.dev';
const env = { DB: fakeD1(), SYNC_SENHA: 'senha-da-dona', MCP_SEGREDO: 'segredo-dona' };
const call = async (path, { method = 'GET', senha, body } = {}) => {
  const res = await worker.fetch(new Request(ORIGEM + path, {
    method, headers: { ...(senha ? { authorization: `Bearer ${senha}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }), env);
  return { status: res.status, json: res.status === 202 ? null : await res.json().catch(() => null) };
};
const rpc = (segredo, method, params = {}) => call(`/mcp/${segredo}`, { method: 'POST', body: { jsonrpc: '2.0', id: 1, method, params } });

test('convite: dona gera, convidada cria a conta e cada uma vê só os próprios dados', async () => {
  assert.equal((await call('/api/convites', { senha: 'errada' })).status, 401);
  const { json: c } = await call('/api/convites', { senha: 'senha-da-dona' });
  assert.match(c.codigo, /^[A-Z2-9]{8}$/);
  assert.equal((await call('/api/convites', { senha: 'senha-da-dona' })).json.codigo, c.codigo, 'o link fica o mesmo');

  const r = await call('/api/entrar', { method: 'POST', body: { codigo: c.codigo.toLowerCase(), nome: 'Amiga' } });
  assert.equal(r.status, 200);
  assert.equal(r.json.url, ORIGEM);
  assert.ok(r.json.mcp.startsWith(`${ORIGEM}/mcp/`));
  // O mesmo link serve para outra pessoa.
  const r2 = await call('/api/entrar', { method: 'POST', body: { codigo: c.codigo, nome: 'Prima' } });
  assert.equal(r2.status, 200); assert.notEqual(r2.json.token, r.json.token);

  const t = r.json.token;
  await call('/api/sync', { method: 'PUT', senha: 'senha-da-dona', body: { estado: { quem: 'dona' }, atualizadoEm: '2026-12-16T10:00:00Z' } });
  await call('/api/sync', { method: 'PUT', senha: t, body: { estado: { profile: { nome: 'amiga' } }, atualizadoEm: '2026-12-16T10:00:00Z' } });
  const dona = (await call('/api/sync', { senha: 'senha-da-dona' })).json;
  const amiga = (await call('/api/sync', { senha: t })).json;
  assert.equal(dona.estado.quem, 'dona'); assert.equal(dona.papel, 'dona');
  assert.equal(amiga.estado.profile.nome, 'amiga'); assert.equal(amiga.papel, 'convidada');

  // Convidada não convida.
  assert.equal((await call('/api/convites', { method: 'POST', senha: t })).status, 403);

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

  // Dona vê a lista e pode tirar a conta.
  const lista = (await call('/api/convites', { senha: 'senha-da-dona' })).json;
  assert.equal(lista.contas.length, 2); assert.equal(lista.contas[0].nome, 'Amiga'); assert.equal(lista.usos, 2);
  await call(`/api/convites?conta=${lista.contas[0].id}`, { method: 'DELETE', senha: 'senha-da-dona' });
  assert.equal((await call('/api/sync', { senha: t })).status, 401);
  assert.equal((await call('/api/sync', { senha: r2.json.token })).status, 200);

  // Trocar o link: o antigo para de valer, quem já entrou continua.
  const novo = (await call('/api/convites', { method: 'POST', senha: 'senha-da-dona' })).json;
  assert.notEqual(novo.codigo, c.codigo);
  assert.equal((await call('/api/entrar', { method: 'POST', body: { codigo: c.codigo } })).status, 404);
  assert.equal((await call('/api/entrar', { method: 'POST', body: { codigo: novo.codigo } })).status, 200);
  assert.equal((await call('/api/sync', { senha: r2.json.token })).status, 200);
});

test('convidada: servidor guarda só o mínimo, ela apaga a conta e contas paradas somem', async () => {
  const { json: c } = await call('/api/convites', { senha: 'senha-da-dona' });
  const { json: r } = await call('/api/entrar', { method: 'POST', body: { codigo: c.codigo, nome: 'Bia' } });
  await call('/api/sync', { method: 'PUT', senha: r.token, body: { estado: { profile: { nome: 'Bia', foto: 'F' }, fotosCorpo: [1], ciclo: {}, prefs: {} }, atualizadoEm: '2026-12-16T11:00:00Z' } });
  const e = (await call('/api/sync', { senha: r.token })).json.estado;
  assert.equal(e.profile.foto, undefined); assert.equal(e.fotosCorpo, undefined); assert.equal(e.ciclo, undefined);
  assert.equal((await call('/api/minha-conta', { method: 'DELETE', senha: 'senha-da-dona' })).status, 403);
  assert.equal((await call('/api/minha-conta', { method: 'DELETE', senha: r.token })).status, 200);
  assert.equal((await call('/api/sync', { senha: r.token })).status, 401);

  const { json: r2 } = await call('/api/entrar', { method: 'POST', body: { codigo: c.codigo, nome: 'Parada' } });
  assert.equal(await limparParadas(env, Date.now() + 89 * 864e5), 0);
  assert.ok(await limparParadas(env, Date.now() + 91 * 864e5) >= 1);
  assert.equal((await call('/api/sync', { senha: r2.token })).status, 401);
});
