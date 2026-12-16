import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { planDay } from '../js/menu.js';
import { pratosDoDia, diasFaltando, naoComeDaCasa, minhasPorcoes, porcoesDosOutros, itensDosOutros, linkDaCasa, lerLinkDaCasa, registrarReceitasDaCasa } from '../js/casa.js';
import { planoPreparo } from '../js/preparo.js';
import { FOOD_BY_ID } from '../js/foods.js';
import worker from '../servidor/src/worker.js';

const DATA = '2026-12-17';
const ELA = { kcal: 1620, p: 113, c: 160, f: 55 };      // emagrecer
const ELE = { kcal: 2900, p: 170, c: 350, f: 85 };      // ganhar massa
const dia = (extra = {}) => ({ date: DATA, meals: {}, extras: [], ...extra });
const ids = (meal) => meal.plan.items.map((i) => i.food.id).sort();

test('mesmos pratos para os dois, porções pelo objetivo de cada um', () => {
  const casa = pratosDoDia(DATA, []);
  assert.ok(casa.almoco && casa.jantar && casa.cafe);
  const a = planDay(ELA, dia(), [], { casa });
  const b = planDay(ELE, dia(), [], { casa });
  for (const id of ['cafe', 'almoco', 'jantar']) {
    const ma = a.meals.find((m) => m.meal.id === id), mb = b.meals.find((m) => m.meal.id === id);
    assert.equal(ma.casa, true);
    const semAzeite = (l) => l.filter((x) => x !== 'azeite');
    assert.deepEqual(semAzeite(ids(ma)), semAzeite(ids(mb)), `${id}: mesmos alimentos`);
    assert.ok(mb.plan.total.kcal > ma.plan.total.kcal, `${id}: ele come mais`);
  }
});

test('o prato da casa serve para todos: nada que alguém não come', () => {
  const dados = { eu: 'a', membros: [{ id: 'a', naoCome: [] }, { id: 'b', naoCome: ['frango', 'tilapia', 'ovo'] }] };
  const exc = naoComeDaCasa(dados, []);
  for (let i = 0; i < 7; i++) {
    const d = `2026-12-${17 + i}`;
    const p = pratosDoDia(d, exc, { receitasPorDia: 0 });
    for (const pr of Object.values(p)) for (const f of Object.values(pr.slots)) assert.ok(!exc.includes(f), `${d}: ${f}`);
  }
});

test('receita só pra mim: a refeição sai da casa só para ela', () => {
  const casa = pratosDoDia(DATA, [], { receitasPorDia: 0 });
  const rec = Object.values(FOOD_BY_ID).find((f) => f.receita && /frango/i.test(f.nome));
  const a = planDay(ELA, dia({ receitas: { almoco: rec?.id || '' } }), [], { casa });
  const alm = a.meals.find((m) => m.meal.id === 'almoco');
  assert.ok(!alm.casa);
  assert.ok(a.meals.find((m) => m.meal.id === 'jantar').casa, 'jantar continua da casa');
});

test('troca na tabela de substituição vale só para ela, o resto do prato segue a casa', () => {
  const casa = pratosDoDia(DATA, [], { receitasPorDia: 0 });
  const carbCasa = casa.almoco.slots.carb;
  const outro = carbCasa === 'batata' ? 'mandioca' : 'batata';
  const a = planDay(ELA, dia({ overrides: { 'almoco.carb': outro } }), [], { casa });
  const alm = a.meals.find((m) => m.meal.id === 'almoco');
  assert.ok(alm.casa);
  assert.ok(alm.plan.items.some((i) => i.food.id === outro));
  assert.ok(alm.plan.items.some((i) => i.food.id === casa.almoco.slots.prot));
});

test('receita da casa que o outro aparelho não tem entra com os dados mínimos', () => {
  const casa = pratosDoDia(DATA, [], { receitasPorDia: 3 });
  const comRec = Object.values(casa).find((p) => p.receita);
  if (!comRec) return; // sem receitas no acervo de teste
  assert.equal(comRec.rx.id, comRec.receita);
  const id = 'rx_teste_casa';
  registrarReceitasDaCasa({ cardapio: { [DATA]: { almoco: { slots: {}, receita: id, rx: { ...comRec.rx, id } } } } });
  assert.ok(FOOD_BY_ID[id]?.receita);
});

test('quem cozinha vê a soma e a divisão por pessoa', () => {
  const casa = pratosDoDia(DATA, [], { receitasPorDia: 0 });
  const semana = (t) => [{ date: DATA, meals: planDay(t, dia(), [], { casa }).meals.map((m) => ({ id: m.meal.id, nome: m.meal.nome, kind: ['almoco', 'jantar'].includes(m.meal.id) ? 'principal' : 'lanche', items: m.plan.items, casa: !!m.casa })) }];
  const dele = minhasPorcoes(semana(ELE));
  assert.ok(dele[DATA].almoco.length);
  const dados = { eu: 'a', membros: [{ id: 'a', nome: 'Ariela' }, { id: 'b', nome: 'Pedro', porcoes: dele }] };
  const outros = porcoesDosOutros(dados, [DATA]);
  assert.equal(outros[0].meals[0].pessoa, 'Pedro');
  const minha = semana(ELA);
  const P = planoPreparo([{ ...minha[0], meals: [...minha[0].meals, ...outros[0].meals] }], { incluir: ['almoco', 'jantar'] });
  const prot = P.tarefas.find((t) => t.id === casa.almoco.slots.prot);
  assert.ok(prot?.divisao?.some((x) => x.nome === 'Pedro') && prot.divisao.some((x) => x.nome === 'Você'));
  assert.ok(itensDosOutros(dados, [DATA]).length > 0);
});

test('link da casa vai e volta', () => {
  const l = linkDaCasa({ url: 'https://srv', casa: 'abc', chave: 'k1', nome: 'Nossa casa' }, 'https://app/');
  assert.deepEqual(lerLinkDaCasa(l), { url: 'https://srv', casa: 'abc', chave: 'k1', nome: 'Nossa casa' });
  assert.equal(lerLinkDaCasa('https://app/#nada'), null);
});

test('diasFaltando só monta os dias que a casa ainda não tem', () => {
  const ja = pratosDoDia(DATA, []);
  const f = diasFaltando({ cardapio: { [DATA]: ja } }, DATA, []);
  assert.ok(!f[DATA]);
  assert.equal(Object.keys(f).length, 14);
});

// ---------- servidor ----------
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
const env = { DB: fakeD1(), SYNC_SENHA: 'x' };
const call = async (method, body, token) => {
  const res = await worker.fetch(new Request('https://srv/api/casa', { method, headers: { 'cf-connecting-ip': '1.2.3.4', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }), env);
  return { status: res.status, json: await res.json().catch(() => null) };
};

test('servidor: criar, entrar, cardápio de quem chega primeiro, trocar, sair', async () => {
  const hoje = new Date().toISOString().slice(0, 10);
  const c = await call('POST', { acao: 'criar', nome: 'Nossa casa', eu: 'Ariela' });
  assert.equal(c.status, 200);
  const e = await call('POST', { acao: 'entrar', casa: c.json.casa.id, chave: 'errada', eu: 'Pedro' });
  assert.equal(e.status, 404);
  const p = await call('POST', { acao: 'entrar', casa: c.json.casa.id, chave: c.json.chave, eu: 'Pedro' });
  assert.equal(p.status, 200);
  assert.equal(p.json.membros.length, 2);

  await call('POST', { acao: 'cardapio', dias: { [hoje]: { almoco: { slots: { prot: 'frango' }, receita: null } } } }, c.json.token);
  const r = await call('POST', { acao: 'cardapio', dias: { [hoje]: { almoco: { slots: { prot: 'tilapia' }, receita: null } } } }, p.json.token);
  assert.equal(r.json.cardapio[hoje].almoco.slots.prot, 'frango', 'quem chegou primeiro vale');

  const t = await call('POST', { acao: 'trocar', date: hoje, refeicao: 'almoco', prato: { slots: { prot: 'patinho' } } }, p.json.token);
  assert.equal(t.json.cardapio[hoje].almoco.slots.prot, 'patinho');
  assert.equal(t.json.cardapio[hoje].almoco.trocado, 'Pedro');

  // Só o mínimo: peso ou outros campos não são guardados.
  const u = await call('PUT', { naoCome: ['frango', '<script>'], porcoes: { [hoje]: { almoco: [['frango', 180], ['x', -1]] } }, peso: 80 }, p.json.token);
  const eu = u.json.membros.find((m) => m.id === u.json.eu);
  assert.deepEqual(eu.naoCome, ['frango']);
  assert.deepEqual(eu.porcoes[hoje].almoco, [['frango', 180]]);
  assert.ok(!('peso' in eu));

  assert.equal((await call('GET', null, 'nao-existe')).status, 401);
  await call('DELETE', null, p.json.token);
  assert.equal((await call('GET', null, p.json.token)).status, 401);
  assert.equal((await call('GET', null, c.json.token)).json.membros.length, 1);
  await call('DELETE', null, c.json.token);
  assert.equal((await call('POST', { acao: 'entrar', casa: c.json.casa.id, chave: c.json.chave, eu: 'X' })).status, 404, 'última pessoa saiu: casa apagada');
});

test('com receitas no acervo: prato da casa com receita, mesmos acompanhamentos', async () => {
  const { ACERVO, recipeFoods } = await import('../js/recipes.js');
  const { setCustomFoods } = await import('../js/foods.js');
  setCustomFoods([], recipeFoods({ receitasLivros: ACERVO.slice(0, 400) }));
  const casa = pratosDoDia(DATA, [], { receitasPorDia: 3 });
  const comRec = Object.entries(casa).filter(([, p]) => p.receita);
  assert.ok(comRec.length >= 1, 'pelo menos uma refeição com receita');
  const a = planDay(ELA, dia(), [], { casa, receitasPorDia: 3 });
  const b = planDay(ELE, dia(), [], { casa, receitasPorDia: 3 });
  for (const [id, p] of comRec) {
    const ma = a.meals.find((m) => m.meal.id === id), mb = b.meals.find((m) => m.meal.id === id);
    assert.equal(ma.plan.items[0].food.id, p.receita);
    assert.equal(mb.plan.items[0].food.id, p.receita);
    const acomp = (m) => m.plan.items.slice(1).map((i) => i.food.id).filter((x) => x !== 'azeite' && !['ovo', 'minas', 'cottage', 'ricota', 'iogurteGrego', 'iogurte', 'banana', 'morango', 'mamao', 'maca'].includes(x)).sort();
    assert.deepEqual(acomp(ma), acomp(mb), id);
    console.log(id, p.rx.nome, ma.plan.items.map((i) => `${i.food.id}:${Math.round(i.g)}`).join(' '), '|', mb.plan.items.map((i) => `${i.food.id}:${Math.round(i.g)}`).join(' '));
  }
});
