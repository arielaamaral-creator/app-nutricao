import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD_BY_ID } from '../js/foods.js';
import { equivalentes, buscarEquivalente, tabelaConsulta, grupoDe } from '../js/substituicao.js';
import { planDayCustom, aplicarTrocas } from '../js/plan.js';
import { portionLabel } from '../js/menu.js';

test('sem pão no café, o cuscuz aparece com o mesmo carboidrato', () => {
  const pao = FOOD_BY_ID.paoFrances;
  const { grupo, itens } = equivalentes(pao, 50, { kind: 'cafe' });
  assert.equal(grupo.id, 'paes');
  const cus = itens.find((x) => x.food.id === 'cuscuz');
  assert.ok(cus, 'cuscuz na lista');
  assert.ok(Math.abs(cus.c - pao.c * 0.5) < 2, `carbo parecido: ${cus.c}`);
  assert.ok(!itens.some((x) => x.food.id === 'arroz'), 'arroz não vira opção de café');
});

test('no almoço, arroz troca por batata/macarrão e frango por peixe, sem porções absurdas', () => {
  const arroz = equivalentes(FOOD_BY_ID.arroz, 120, { kind: 'principal' }).itens.map((x) => x.food.id);
  assert.ok(arroz.includes('batata') && arroz.includes('macarrao') && arroz.includes('cuscuz'));
  const carnes = equivalentes(FOOD_BY_ID.frango, 100, { kind: 'principal' }).itens;
  assert.ok(carnes.some((x) => x.food.id === 'tilapia'));
  assert.ok(!carnes.some((x) => x.food.id === 'ovo'), '5 ovos não é troca real');
  assert.equal(grupoDe('ovo', 'cafe').id, 'recheios');
  assert.equal(grupoDe('ovo', 'principal').id, 'carnes');
});

test('busca livre calcula a quantidade equivalente', () => {
  const r = buscarEquivalente(FOOD_BY_ID.paoFrances, 50, 'cusc', { kind: 'cafe' });
  assert.equal(r[0].food.id, 'cuscuz');
  assert.ok(r[0].g >= 100 && r[0].g <= 130);
});

test('troca do Meu plano vale só no dia e guarda o original', () => {
  const plan = { ativo: true, refeicoes: [{ id: 'r1', nome: 'Café da manhã', hora: '07:00', opcoes: [{ id: 'o1', nome: 'Pão com ovo', itens: [{ foodId: 'paoFrances', g: 50 }, { foodId: 'ovo', g: 100 }] }] }] };
  const day = { date: '2026-12-16', meals: {}, extras: [], trocas: { r1: { o1: { paoFrances: { foodId: 'cuscuz', g: 115 } } } } };
  const r = planDayCustom(plan, day).meals[0];
  assert.equal(r.items[0].food.id, 'cuscuz');
  assert.equal(r.items[0].trocadoDe, 'paoFrances');
  assert.equal(r.items[1].food.id, 'ovo');
  const outro = planDayCustom(plan, { date: '2026-12-17', meals: {}, extras: [] }).meals[0];
  assert.equal(outro.items[0].food.id, 'paoFrances');
  assert.equal(aplicarTrocas({}, 'r1', plan.refeicoes[0].opcoes[0]), plan.refeicoes[0].opcoes[0]);
});

test('tabela de consulta tem todos os grupos', () => {
  const t = tabelaConsulta(portionLabel);
  assert.ok(t.length >= 10);
  assert.ok(t.every((g) => g.linhas.length >= 2));
});

test('no cardápio automático, a troca usa a quantidade equivalente escolhida', async () => {
  const { planDay } = await import('../js/menu.js');
  const t = { kcal: 1800, p: 120, c: 200, f: 55 };
  const base = { date: '2026-12-16', meals: {}, extras: [], overrides: {} };
  const cafe = planDay(t, base).meals.find((m) => m.meal.id === 'cafe');
  const carb = cafe.plan.items.find((x) => x.slot === 'carb');
  const { itens } = equivalentes(carb.food, carb.g, { kind: 'cafe' });
  const alvo = itens.find((x) => x.food.id !== carb.food.id);
  const day = { ...base, overrides: { 'cafe.carb': alvo.food.id }, overridesG: { 'cafe.carb': alvo.g } };
  const it = planDay(t, day).meals.find((m) => m.meal.id === 'cafe').plan.items.find((x) => x.slot === 'carb');
  assert.equal(it.food.id, alvo.food.id);
  assert.equal(it.g, alvo.g);
});
