import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planDay } from '../js/menu.js';
import { toProposal, applyProposal } from '../js/chatcoach.js';

const t = { kcal: 1800, p: 130, c: 180, f: 60 };
const novoDia = (date) => ({ date, tipo: 'normal', meals: {}, overrides: {}, extras: [], planChoice: {} });

test('nutri coloca chocolate no almoço: entra hoje e sai da meta da refeição', () => {
  const state = { profile: {}, prefs: {}, excluded: [], days: {} };
  const p = toProposal('adicionar_na_refeicao', { refeicao: 'almoco', alimento: 'chocolateLeite', gramas: 20, quando: 'hoje' }, state);
  assert.ok(!p.erro, p.erro);
  applyProposal(state, p);
  const day = state.days[p.data];
  assert.equal(day.adicoes.almoco[0].foodId, 'chocolateLeite');
  const antes = planDay(t, novoDia(p.data), [], { receitasPorDia: 0 });
  const depois = planDay(t, day, [], { receitasPorDia: 0 });
  const alm = depois.meals.find((m) => m.meal.id === 'almoco').plan;
  assert.ok(alm.items.some((i) => i.adicao && i.food.id === 'chocolateLeite'));
  // O chocolate sai da meta: o que o almoço não consegue absorver (porções mínimas) sai do jantar.
  assert.ok(depois.projected.kcal <= antes.projected.kcal + 40, `${depois.projected.kcal} vs ${antes.projected.kcal}`);
  // tirar
  applyProposal(state, toProposal('adicionar_na_refeicao', { refeicao: 'almoco', alimento: 'chocolateLeite', gramas: 0, quando: 'hoje' }, state));
  assert.ok(!state.days[p.data].adicoes.almoco);
});

test('"sempre" fica nos combinados e vale para qualquer dia', () => {
  const state = { profile: {}, prefs: {}, excluded: [], days: {} };
  applyProposal(state, toProposal('adicionar_na_refeicao', { refeicao: 'jantar', alimento: 'chocolateLeite', gramas: 15, quando: 'sempre' }, state));
  assert.equal(state.prefs.adicoes.jantar[0].g, 15);
  const pl = planDay(t, novoDia('2027-01-05'), [], { ...state.prefs, receitasPorDia: 0 });
  assert.ok(pl.meals.find((m) => m.meal.id === 'jantar').plan.items.some((i) => i.adicao));
  assert.ok(toProposal('adicionar_na_refeicao', { refeicao: 'almoco', alimento: 'naoexiste', gramas: 10, quando: 'hoje' }, state).erro);
});

import { planDayCustom, refeicaoDoPlano } from '../js/plan.js';
test('Meu plano com ids próprios: chocolate pedido para o lanche cai no "Lanche" do plano', () => {
  const plan = { ativo: true, refeicoes: [
    { id: 'a1', nome: 'Café da manhã', hora: '07:00', opcoes: [{ id: 'o1', itens: [{ foodId: 'ovo', g: 100 }] }] },
    { id: 'a2', nome: 'Almoço', hora: '12:00', opcoes: [{ id: 'o2', itens: [{ foodId: 'arroz', g: 100 }] }] },
    { id: 'a3', nome: 'Lanche', hora: '16:00', opcoes: [{ id: 'o3', itens: [{ foodId: 'banana', g: 100 }] }] },
  ] };
  assert.equal(refeicaoDoPlano(plan, 'lancheTarde').id, 'a3');
  assert.equal(refeicaoDoPlano(plan, 'almoco').id, 'a2');
  const state = { profile: {}, prefs: {}, excluded: [], days: {}, plan };
  const p = toProposal('adicionar_na_refeicao', { refeicao: 'lancheTarde', alimento: 'chocolateLeite', gramas: 20, quando: 'sempre' }, state);
  assert.equal(p.refeicao, 'a3');
  applyProposal(state, p);
  const d = planDayCustom(plan, novoDia('2027-01-05'), { adicoes: { ...state.prefs.adicoes, almoco: [{ foodId: 'chocolateLeite', g: 10 }] } });
  assert.ok(d.meals.find((m) => m.meal.id === 'a3').items.some((i) => i.adicao));
  assert.ok(d.meals.find((m) => m.meal.id === 'a2').items.some((i) => i.adicao));
});
