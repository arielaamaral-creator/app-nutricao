import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coachMessages } from '../js/coach.js';
import { recipeFood, recipeTotals, normalizeRecipe, BUILTIN_RECIPES } from '../js/recipes.js';
import { offToFood } from '../js/lookup.js';
import { buildRecipeMeal, portionLabel } from '../js/menu.js';
import { FOOD_BY_ID } from '../js/foods.js';

const today = '2026-12-15';
const day = (date, meals, extra = {}) => ({ date, meals, extras: [], ...extra });
const done = { status: 'feita', eaten: { kcal: 400, p: 30, c: 40, f: 10 } };
const skip = { status: 'pulada', eaten: { kcal: 0, p: 0, c: 0, f: 0 } };
const shift = (n) => { const d = new Date(today + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

function week(mealsFn, extra = () => ({})) {
  const days = {};
  for (let i = 1; i <= 7; i++) days[shift(-i)] = day(shift(-i), mealsFn(i), extra(i));
  return days;
}

const base = { checkins: [], weights: [], objetivo: 'perder', waterGoalMl: 2500, today };

test('sem dados: mensagem de boas-vindas', () => {
  const m = coachMessages({ ...base, days: {} });
  assert.equal(m[0].key, 'inicio');
});

test('adesão baixa gera puxão de orelha; tom firme muda o texto', () => {
  const days = week(() => ({ a: skip, b: skip, c: done }));
  const g = coachMessages({ ...base, days });
  const f = coachMessages({ ...base, days, tom: 'firme' });
  assert.ok(g.some((m) => m.key === 'adesaoBaixa' && m.tipo === 'puxao'));
  const tg = g.find((m) => m.key === 'adesaoBaixa').texto, tf = f.find((m) => m.key === 'adesaoBaixa').texto;
  assert.notEqual(tg, tf);
  assert.match(tf, /33%/);
});

test('adesão alta, água e perda de peso geram parabéns', () => {
  const days = week(() => ({ a: done, b: done, c: done }), () => ({ agua: 2600 }));
  const weights = [{ x: shift(-40), y: 70 }, { x: shift(-20), y: 69.2 }, { x: shift(-2), y: 68.6 }];
  const m = coachMessages({ ...base, days, weights });
  const keys = m.map((x) => x.key);
  assert.ok(keys.includes('adesaoAlta'));
  assert.ok(keys.includes('aguaOk'));
  assert.ok(keys.includes('pesoCaindo'));
  assert.ok(m.every((x) => !x.texto.includes('{')));
});

test('extras e álcool demais', () => {
  const vinho = { tipo: 'bebida', nome: 'Vinho', kcal: 125 };
  const days = week(() => ({ a: done }), (i) => ({ extras: i <= 6 ? [vinho, { tipo: 'comida', nome: 'Pizza', kcal: 300 }] : [] }));
  const keys = coachMessages({ ...base, days }).map((x) => x.key);
  assert.ok(keys.includes('extras'));
  assert.ok(keys.includes('alcool'));
});

test('sem ânimo: consolo vem primeiro', () => {
  const days = week(() => ({ a: done }));
  const m = coachMessages({ ...base, days, semAnimo: true });
  assert.equal(m[0].tipo, 'consolo');
});

test('dias sem registro depois de ter usado', () => {
  const days = { [shift(-10)]: day(shift(-10), { a: done }), [shift(-5)]: day(shift(-5), { a: done }) };
  const m = coachMessages({ ...base, days });
  assert.ok(m.some((x) => x.key === 'semRegistro'));
});

test('receita vira alimento por porção', () => {
  const r = normalizeRecipe(BUILTIN_RECIPES.find((x) => x.id === 'b_frango'));
  const t = recipeTotals(r);
  const f = recipeFood(r);
  assert.equal(f.id, 'r_b_frango');
  assert.equal(Math.round(f.unidade.g), Math.round(t.g / 5));
  assert.equal(Math.round(f.kcal * f.unidade.g / 100), Math.round(t.kcal / 5));
});

test('todas as receitas prontas usam alimentos que existem', () => {
  for (const r of BUILTIN_RECIPES) for (const [id] of r.ingredientes) assert.ok(FOOD_BY_ID[id], `${r.id}: ${id}`);
});

test('refeição com receita escolhe porções perto da meta', () => {
  const food = recipeFood(normalizeRecipe(BUILTIN_RECIPES.find((x) => x.id === 'b_crepioca')));
  const built = buildRecipeMeal(food, { p: 30, c: 40, f: 15 });
  assert.equal(built.items[0].porcoes % 0.5, 0);
  assert.ok(Math.abs(built.total.kcal - 415) < food.kcal * food.unidade.g / 100);
  assert.match(portionLabel(food, food.unidade.g * 1.5), /^1,5 porções/);
});

test('produto do Open Food Facts vira alimento', () => {
  const f = offToFood({ code: '789', product_name: 'Iogurte X', brands: 'Marca Y, Outra', serving_quantity: 170,
    nutriments: { 'energy-kcal_100g': 61.4, proteins_100g: 3.21, carbohydrates_100g: 4.8, fat_100g: 3.1 } });
  assert.deepEqual([f.nome, f.marca, f.codigo, f.kcal, f.p, f.unidade.g], ['Iogurte X', 'Marca Y', '789', 61, 3.2, 170]);
  assert.equal(offToFood({ product_name: 'Sem dados', nutriments: {} }), null);
  assert.equal(offToFood({ product_name: 'Kj', nutriments: { energy_100g: 418.4 } }).kcal, 100);
});

test('o tom se adapta ao momento', async () => {
  const { adaptiveTone } = await import('../js/coach.js');
  assert.equal(adaptiveTone({ pct: 40, pctAnt: 90 }), 'gentil'); // deslize isolado
  assert.equal(adaptiveTone({ pct: 40, pctAnt: 45 }), 'firme'); // deslize repetido
  assert.equal(adaptiveTone({ pct: 40, pctAnt: 45, semAnimo: true }), 'gentil');
  assert.equal(adaptiveTone({ pct: 40, pctAnt: 45, estressada: true }), 'gentil');
  assert.equal(adaptiveTone({ gap: 5 }), 'firme');
  // Duas semanas ruins seguidas deixam o nutri firme sem ninguém escolher.
  const days = {};
  for (let i = 1; i <= 14; i++) days[shift(-i)] = { meals: { a: skip, b: skip, c: done } };
  const m = coachMessages({ ...base, days });
  assert.equal(m[0].tom, 'firme');
});
