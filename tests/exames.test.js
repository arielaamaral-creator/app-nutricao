import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { avaliarResultado, analisarExame, lerLaudo, focoDoCardapio, FOCOS, MARCADORES } from '../js/exames.js';
import { planDay } from '../js/menu.js';
import { FOOD_BY_ID } from '../js/foods.js';
import { applyOp } from '../js/ops.js';
import { syncNow } from '../js/sync.js';
import worker from '../servidor/src/worker.js';

const T = { kcal: 1700, p: 115, c: 180, f: 55 };
const dia = (date) => ({ date, meals: {}, overrides: {}, extras: [], planChoice: {} });
const datas = Array.from({ length: 30 }, (_, i) => { const d = new Date(Date.UTC(2026, 10, 1 + i)); return d.toISOString().slice(0, 10); });

test('todos os alimentos dos focos existem na tabela', () => {
  for (const [id, f] of Object.entries(FOCOS)) for (const x of [...f.favorecer, ...f.reduzir]) assert.ok(FOOD_BY_ID[x], `${id}: ${x}`);
  for (const m of MARCADORES) for (const f of [...(m.baixo || []), ...(m.alto || [])]) assert.ok(FOCOS[f], m.id);
});

test('compara com a faixa do laboratório ou com a comum', () => {
  assert.equal(avaliarResultado({ marcador: 'ferritina', valor: 8 }, 'F').status, 'baixo');
  assert.equal(avaliarResultado({ marcador: 'ferritina', valor: 8 }, 'F').bemFora, true);
  assert.equal(avaliarResultado({ marcador: 'ferritina', valor: 40 }, 'F').status, 'ok');
  assert.equal(avaliarResultado({ marcador: 'ferritina', valor: 40, min: 50, max: 200 }, 'F').status, 'baixo');
  assert.equal(avaliarResultado({ marcador: 'ldl', valor: 150 }, 'F').status, 'alto');
  assert.equal(avaliarResultado({ marcador: 'hdl', valor: 70 }, 'F').status, 'ok');
  assert.equal(avaliarResultado({ marcador: 'hemoglobina', valor: 13 }, 'M').status, 'baixo');
  assert.equal(avaliarResultado({ marcador: 'hemoglobina', valor: 13 }, 'F').status, 'ok');
});

test('analisa: focos de alimentação, e tireoide/rins só com aviso médico', () => {
  const A = analisarExame({ resultados: [
    { marcador: 'ferritina', valor: 9 }, { marcador: 'vitD', valor: 18 }, { marcador: 'glicose', valor: 88 }, { marcador: 'tsh', valor: 7 },
  ] }, 'F');
  assert.deepEqual(A.focos.map((f) => f.id).sort(), ['ferro', 'vitD']);
  assert.equal(A.fora.length, 3);
  assert.ok(A.fora.some((i) => i.marcador === 'tsh'));
  assert.equal(A.bemFora, true);
});

const LAUDO = `LABORATÓRIO EXEMPLO
Paciente: Fulana   Data da coleta: 02/12/2026 07:40
HEMOGRAMA COMPLETO
Hemoglobina 11,4 g/dL 12,0 a 15,5
Hemoglobina corpuscular média (HCM) 27 pg 26 a 34
FERRITINA
Resultado: 12,5 ng/mL
Valores de referência:
Homens: 30 a 400 ng/mL
Mulheres: 15 a 150 ng/mL
VITAMINA D - 25 HIDROXI
Resultado 52,5 nmol/L
Referência: superior a 20 ng/mL
GLICOSE
Glicose 104 mg/dL 70 a 99 mg/dL
HEMOGLOBINA GLICADA (HbA1c) 5,4 %
COLESTEROL TOTAL 212 mg/dL Desejável: inferior a 190
LDL COLESTEROL 140 mg/dL
HDL COLESTEROL 52 mg/dL
TRIGLICERÍDEOS 98 mg/dL
VITAMINA B12 410 pg/mL 197 a 771`;

test('lê um laudo com formatos diferentes', () => {
  const r = lerLaudo(LAUDO, 'F');
  const v = Object.fromEntries(r.resultados.map((x) => [x.marcador, x]));
  assert.equal(r.data, '2026-12-02');
  assert.equal(v.hemoglobina.valor, 11.4); assert.equal(v.hemoglobina.min, 12); assert.equal(v.hemoglobina.max, 15.5);
  assert.equal(v.ferritina.valor, 12.5); assert.equal(v.ferritina.min, 15); assert.equal(v.ferritina.max, 150);
  assert.equal(v.vitD.valor, 21); assert.equal(v.vitD.unidade, 'ng/mL');
  assert.equal(v.glicose.valor, 104); assert.equal(v.glicose.max, 99);
  assert.equal(v.hba1c.valor, 5.4);
  assert.equal(v.colTotal.valor, 212); assert.equal(v.ldl.valor, 140); assert.equal(v.hdl.valor, 52); assert.equal(v.trig.valor, 98);
  assert.equal(v.b12.valor, 410); assert.equal(v.b12.max, 771);
  const A = analisarExame({ resultados: r.resultados }, 'F');
  assert.deepEqual(A.focos.map((f) => f.id).sort(), ['b12', 'colesterol', 'ferro', 'folato', 'glicemia']);
});

test('cardápio: ferro baixo põe mais carne vermelha, glicemia alta tira pão francês e tapioca', () => {
  const state = { profile: { sexo: 'F' }, exames: { ativo: true, lista: [{ id: 'a', data: '2026-11-01', resultados: [{ marcador: 'ferritina', valor: 8 }, { marcador: 'glicose', valor: 112 }] }] } };
  const foco = focoDoCardapio(state, '2026-11-10');
  assert.deepEqual(foco.ids.sort(), ['ferro', 'glicemia']);
  const conta = (prefs) => {
    let verm = 0; const usados = new Set();
    for (const d of datas) {
      const p = planDay(T, dia(d), [], prefs);
      for (const r of p.meals) for (const it of r.plan.items) { usados.add(it.food.id); if (['patinho', 'carneMoida', 'alcatra'].includes(it.food.id)) verm++; }
    }
    return { verm, usados };
  };
  const sem = conta({}), com = conta({ foco });
  assert.ok(com.verm > sem.verm, `${com.verm} > ${sem.verm}`);
  for (const id of ['paoFrances', 'tapioca']) { assert.ok(sem.usados.has(id), id); assert.ok(!com.usados.has(id), id); }
  const marcado = planDay(T, dia('2026-11-03'), [], { foco }).meals.flatMap((r) => r.plan.items).filter((it) => it.foco);
  assert.ok(marcado.length > 0);
  // Desligado ou exame com mais de 1 ano: sem ajuste.
  assert.equal(focoDoCardapio({ ...state, exames: { ...state.exames, ativo: false } }, '2026-11-10'), null);
  assert.equal(focoDoCardapio(state, '2028-01-10'), null);
});

test('nutri na IA manda só o foco; o app guarda no aparelho', () => {
  const s = { profile: {} };
  assert.match(applyOp(s, { tipo: 'foco', data: '2026-12-16', focos: ['ferro', 'xyz'] }), /Ferro/);
  assert.deepEqual(s.exames.ia, { focos: ['ferro'], data: '2026-12-16' });
  assert.deepEqual(focoDoCardapio(s).ids, ['ferro']);
  applyOp(s, { tipo: 'foco', data: '2026-12-17', focos: [] });
  assert.equal(s.exames.ia, undefined);
});

test('exame nunca vai para o servidor e não se perde ao sincronizar', async () => {
  const enviados = [];
  const antigo = globalThis.fetch;
  globalThis.fetch = async (url, opt) => {
    if (opt.method === 'PUT') { enviados.push(JSON.parse(opt.body)); return new Response('{}'); }
    return new Response(JSON.stringify({ estado: { profile: { nome: 'Outro aparelho' }, atualizadoEm: '2099-01-01' }, atualizadoEm: '2099-01-01', ops: [], papel: 'dona' }));
  };
  try {
    const state = { profile: {}, exames: { lista: [{ id: 'a', data: '2026-12-01', resultados: [{ marcador: 'b12', valor: 150 }] }] }, atualizadoEm: '2026-01-01' };
    const r = await syncNow({ url: 'https://x', token: 't' }, state);
    assert.equal(enviados[0].estado.exames, undefined);
    assert.equal(r.state.profile.nome, 'Outro aparelho');
    assert.equal(r.state.exames.lista.length, 1);
  } finally { globalThis.fetch = antigo; }
});

test('servidor: descarta exame que chegue por app antigo e oferece focar_nutrientes', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../servidor/schema.sql', import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({ bind: (...a) => stmt(sql, a), first: async () => db.prepare(sql).get(...args) ?? null, all: async () => ({ results: db.prepare(sql).all(...args) }), run: async () => { db.prepare(sql).run(...args); return { meta: {} }; } });
  const env = { DB: { prepare: (sql) => stmt(sql), batch: async (l) => { for (const s of l) await s.run(); } }, SYNC_SENHA: 's', MCP_SEGREDO: 'm' };
  const call = (path, method, body, senha) => worker.fetch(new Request('https://n.dev' + path, { method, headers: { 'cf-connecting-ip': '1.1.1.1', ...(senha ? { authorization: `Bearer ${senha}` } : {}), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }), env);
  await call('/api/sync', 'PUT', { estado: { profile: {}, exames: { lista: [1] } }, atualizadoEm: '2026-12-16T10:00:00Z', opsAplicadas: [] }, 's');
  const salvo = await (await call('/api/sync', 'GET', null, 's')).json();
  assert.equal(salvo.estado.exames, undefined);
  const lista = await (await call('/mcp/m', 'POST', { jsonrpc: '2.0', id: 1, method: 'tools/list' })).json();
  assert.ok(lista.result.tools.some((t) => t.name === 'focar_nutrientes'));
  const r = await (await call('/mcp/m', 'POST', { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'focar_nutrientes', arguments: { focos: ['vitD'] } } })).json();
  assert.match(r.result.content[0].text, /Vitamina D/);
  const fila = await (await call('/api/sync', 'GET', null, 's')).json();
  assert.deepEqual(fila.ops.map((o) => o.op.tipo), ['foco']);
  assert.deepEqual(fila.ops[0].op.focos, ['vitD']);
  const init = await (await call('/mcp/m', 'POST', { jsonrpc: '2.0', id: 3, method: 'initialize', params: {} })).json();
  assert.match(init.result.instructions, /SEM dar diagnóstico/);
});
