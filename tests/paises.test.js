import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAISES, cardapioDoPais, prefsComPais, rarosPadrao, nomeNoPais, refeicaoDoPais } from '../js/paises.js';
import { planDay, MEALS } from '../js/menu.js';
import { FOOD_BY_ID } from '../js/foods.js';

const T = { kcal: 1700, p: 115, c: 180, f: 55 };
const dia = (date, extra = {}) => ({ date, meals: {}, overrides: {}, extras: [], planChoice: {}, ...extra });
const datas = Array.from({ length: 40 }, (_, i) => new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10));
const idsDoMes = (prefs, excl = []) => {
  const ids = new Set();
  for (const d of datas) for (const r of planDay(T, dia(d), excl, prefs).meals) for (const it of r.plan.items) ids.add(it.food.id);
  return ids;
};

test('todos os alimentos dos países existem na tabela', () => {
  for (const p of PAISES) {
    const c = cardapioDoPais(p.id);
    if (p.id === 'BR') { assert.equal(c, null); continue; }
    for (const x of [...c.raros, ...c.comuns, ...Object.keys(c.nomes)]) assert.ok(FOOD_BY_ID[x], `${p.id}: ${x}`);
  }
});

test('no Brasil nada muda', () => {
  const st = { profile: { pais: 'BR' }, prefs: {} };
  assert.equal(prefsComPais(st).pais, undefined);
  assert.equal(prefsComPais({ profile: {}, prefs: {} }).pais, undefined);
});

test('nos EUA e na Alemanha, tapioca, requeijão e queijo minas saem do cardápio automático', () => {
  for (const id of ['US', 'DE', 'JP']) {
    const ids = idsDoMes({ pais: cardapioDoPais(id) });
    for (const x of ['tapioca', 'requeijaoLight', 'minas', 'mandioquinha', 'cuscuz']) assert.ok(!ids.has(x), `${id}: ${x}`);
    // Continua tendo café, almoço e jantar completos.
    for (const d of datas.slice(0, 5)) {
      const p = planDay(T, dia(d), [], { pais: cardapioDoPais(id) });
      for (const r of p.meals) assert.ok(r.plan.items.length >= 2, `${id} ${r.meal.id}`);
      assert.ok(Math.abs(p.projected.kcal - T.kcal) < T.kcal * 0.15, `${id} kcal ${p.projected.kcal}`);
    }
  }
  // No Brasil eles aparecem.
  const br = idsDoMes({});
  assert.ok(br.has('tapioca') && br.has('requeijaoLight'));
});

test('no Japão aparece mais o que é comum lá', () => {
  const conta = (prefs) => { let n = 0; for (const d of datas) for (const r of planDay(T, dia(d), [], prefs).meals) for (const it of r.plan.items) if (['salmao', 'batataDoce', 'arroz'].includes(it.food.id)) n++; return n; };
  assert.ok(conta({ pais: cardapioDoPais('JP') }) > conta({}));
});

test('o que a pessoa marca que acha onde mora volta', () => {
  const sem = cardapioDoPais('US');
  assert.ok(sem.raros.includes('tapioca'));
  const com = cardapioDoPais('US', { acho: ['tapioca'] });
  assert.ok(!com.raros.includes('tapioca'));
  assert.ok(idsDoMes({ pais: com }).has('tapioca'));
  // Portugal já vem com os produtos brasileiros que se acha por lá.
  assert.ok(!cardapioDoPais('PT').raros.includes('tapioca'));
  assert.ok(rarosPadrao('PT').includes('minas'));
});

test('a escolha dela vale: troca do dia e "sempre usar" com alimento raro no país', () => {
  const pais = cardapioDoPais('US');
  const p = planDay(T, dia(datas[0], { overrides: { 'cafe.carb': 'tapioca' } }), [], { pais });
  assert.ok(p.meals.find((r) => r.meal.id === 'cafe').plan.items.some((it) => it.food.id === 'tapioca'));
  const q = planDay(T, dia(datas[1]), [], { pais, fixos: { 'almoco.leg': 'feijaoCarioca' } });
  assert.ok(q.meals.find((r) => r.meal.id === 'almoco').plan.items.some((it) => it.food.id === 'feijaoCarioca'));
});

test('refeição sem opção que sobre fica como está; nome no mercado', () => {
  const m = { id: 'x', slots: [{ key: 'a', opcoes: ['tapioca'] }] };
  assert.deepEqual(refeicaoDoPais(m, cardapioDoPais('US')).slots[0].opcoes, ['tapioca']);
  assert.equal(nomeNoPais(cardapioDoPais('US'), 'iogurteGrego'), 'Greek yogurt');
  assert.equal(nomeNoPais(cardapioDoPais('FR'), 'iogurteGrego'), '');
  assert.ok(MEALS.length);
});
