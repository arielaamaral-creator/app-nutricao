import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planDayCustom, planAverage, optionTotal, chosenOption } from '../js/plan.js';
import { shoppingList } from '../js/shopping.js';
import { isoWeek, weekStreak, achievements, monthReport } from '../js/progress.js';
import { waterGoal } from '../js/extras.js';
import { planDay } from '../js/menu.js';

const plan = {
  ativo: true,
  refeicoes: [
    { id: 'm1', nome: 'Café', hora: '07:00', opcoes: [
      { id: 'a', nome: 'Pão e ovo', itens: [{ foodId: 'paoFrances', g: 50 }, { foodId: 'ovo', g: 100 }] },
      { id: 'b', nome: 'Iogurte', itens: [{ foodId: 'iogurte', g: 170 }, { foodId: 'aveia', g: 30 }] },
    ] },
    { id: 'm2', nome: 'Almoço', hora: '12:00', opcoes: [
      { id: 'c', itens: [{ foodId: 'arroz', g: 100 }, { foodId: 'feijaoCarioca', g: 100 }, { foodId: 'frango', g: 120 }] },
    ] },
  ],
};

test('total de uma opção', () => {
  const t = optionTotal(plan.refeicoes[0].opcoes[0]);
  assert.equal(Math.round(t.kcal), 150 + 146);
});

test('opção escolhida vale; sem escolha faz rodízio', () => {
  const meal = plan.refeicoes[0];
  assert.equal(chosenOption(meal, { date: '2026-12-15', planChoice: { m1: 'b' } }).id, 'b');
  const a = chosenOption(meal, { date: '2026-12-15' }).id;
  const b = chosenOption(meal, { date: '2026-12-16' }).id;
  assert.notEqual(a, b);
});

test('dia no plano próprio soma feitas, extras e pendentes', () => {
  const day = { date: '2026-12-15', planChoice: { m1: 'a' }, meals: { m1: { status: 'feita', eaten: { kcal: 300, p: 20, c: 30, f: 10 } } }, extras: [{ kcal: 150, p: 1, c: 12, f: 0 }] };
  const r = planDayCustom(plan, day);
  assert.equal(r.consumed.kcal, 450);
  const almoco = optionTotal(plan.refeicoes[1].opcoes[0]).kcal;
  assert.equal(Math.round(r.projected.kcal), Math.round(450 + almoco));
});

test('média do plano usa a média das opções', () => {
  const avg = planAverage(plan);
  const cafe = (optionTotal(plan.refeicoes[0].opcoes[0]).kcal + optionTotal(plan.refeicoes[0].opcoes[1]).kcal) / 2;
  assert.equal(Math.round(avg.kcal), Math.round(cafe + optionTotal(plan.refeicoes[1].opcoes[0]).kcal));
});

test('extras do dia reduzem o que sobra no cardápio automático', () => {
  const t = { kcal: 2000, p: 120, c: 230, f: 60 };
  const base = planDay(t, { date: '2026-12-15', meals: {} });
  const extra = planDay(t, { date: '2026-12-15', meals: {}, extras: [{ kcal: 500, p: 5, c: 60, f: 25 }] });
  assert.equal(extra.consumed.kcal, 500);
  assert.ok(extra.remaining.c < base.remaining.c);
});

test('lista de compras soma e converte para cru', () => {
  const list = shoppingList([{ foodId: 'arroz', g: 500 }, { foodId: 'arroz', g: 500 }, { foodId: 'ovo', g: 150 }, { foodId: 'leite', g: 1200 }]);
  const arroz = list.find((x) => x.id === 'arroz');
  assert.equal(arroz.nome, 'Arroz branco (cru)');
  assert.equal(arroz.qtd, '400 g');
  assert.equal(list.find((x) => x.id === 'ovo').qtd, '3 unidades');
  assert.equal(list.find((x) => x.id === 'leite').qtd, '1,2 L');
});

test('semana ISO e sequência de check-ins', () => {
  assert.equal(isoWeek('2026-12-14'), '2026-W51');
  assert.equal(isoWeek('2026-01-01'), '2026-W01');
  const cks = [{ data: '2026-11-25' }, { data: '2026-12-02' }, { data: '2026-12-09' }];
  assert.equal(weekStreak(cks, '2026-12-15'), 3);
  assert.equal(weekStreak([...cks, { data: '2026-12-15' }], '2026-12-15'), 4);
  assert.equal(weekStreak([{ data: '2026-11-01' }], '2026-12-15'), 0);
});

test('conquistas e relatório do mês', () => {
  const checkins = [{ data: '2026-12-01', adesao: 4 }, { data: '2026-12-08', adesao: 2 }];
  const weights = [{ x: '2026-11-01', y: 70 }, { x: '2026-12-01', y: 68 }, { x: '2026-12-08', y: 67.5 }];
  const days = { '2026-12-10': { date: '2026-12-10', agua: 2500, sono: 4, meals: { a: { status: 'feita' } }, extras: [{}] } };
  const ach = achievements({ checkins, weights, days, waterGoalMl: 2400, today: '2026-12-10' });
  assert.ok(ach.find((a) => a.nome === 'Primeiro check-in').ok);
  assert.ok(ach.find((a) => a.nome === '3% do peso inicial').ok);
  assert.ok(!ach.find((a) => a.nome === '5% do peso inicial').ok);
  const r = monthReport({ month: '2026-12', checkins, days, weights, fats: [], waterGoalMl: 2400 });
  assert.equal(r.checkins, 2);
  assert.equal(r.adesao, 6); // check-ins antigos (1 a 5) contam em dobro na escala de 10
  assert.equal(r.pesoVar, -0.5);
  assert.equal(r.diasAgua, 1);
  assert.equal(r.extras, 1);
});

test('meta de água', () => {
  assert.equal(waterGoal(68), 2400); // 35 ml × 68 kg = 2380, arredondado de 50 em 50
  assert.equal(waterGoal(null), 2000);
  assert.equal(waterGoal(150), 4000);
});

test('resumo automático da semana: refeições, água e exercício', async () => {
  const { weekSummary, adherenceScore, weekStart } = await import('../js/progress.js');
  const { waterGoal } = await import('../js/extras.js');
  assert.equal(weekStart('2026-12-17'), '2026-12-14');
  assert.equal(waterGoal(68.6), 2400);
  const feita = { status: 'feita' }, pulada = { status: 'pulada' };
  const days = {
    '2026-12-14': { meals: { a: feita, b: feita, c: feita, d: pulada }, agua: 2500, atividades: [{ id: 1 }] },
    '2026-12-15': { meals: { a: feita, b: feita }, agua: 1000 },
    '2026-12-16': { meals: { a: feita }, agua: 2400, passos: 9000 },
  };
  const w = weekSummary({ days, date: '2026-12-16', today: '2026-12-16', mealsPerDay: 5, waterGoalFor: () => 2400 });
  // seg: 5 previstas (4 marcadas), ter: 5, qua (hoje): só a marcada
  assert.equal(w.previstas, 11);
  assert.equal(w.seguidas, 6);
  assert.equal(w.pct, 55);
  assert.equal(w.aguaOk, 2);
  assert.equal(w.exercicio, 2);
  assert.equal(w.dias, 3);
  assert.equal(adherenceScore(75), 4);
  assert.equal(adherenceScore(100), 5);
  assert.equal(adherenceScore(10), 1);
});

test('mapa do corpo compara regiões entre avaliações', async () => {
  const { compareRegions, bodySvg, compositionDelta } = await import('../js/bodymap.js');
  const a = { circ: { cintura: 80, braco: 29.5, bracoContraido: 31 }, dobras: { triceps: 26 } };
  const b = { circ: { cintura: 77, braco: 29.5, bracoContraido: 32, quadril: 101 }, dobras: { triceps: 23 } };
  const c = compareRegions(a, b, 'circ');
  const by = Object.fromEntries(c.map((r) => [r.key, r]));
  assert.equal(by.cintura.delta, -3);
  assert.equal(by.cintura.tom, 'bom');
  assert.equal(by.bracoContraido.tom, 'neutro');
  assert.equal(by.braco.tom, 'igual');
  assert.equal(by.quadril.delta, null);
  const d = compareRegions(a, b, 'dobras');
  assert.equal(d[0].delta, -3);
  const svg = bodySvg(c, 'circ');
  assert.match(svg, /Cintura/);
  assert.match(svg, /−3/);
  assert.equal(compositionDelta({ peso: 70, percGordura: 30 }, { peso: 69, percGordura: 28.5 }).percGordura, -1.5);
});
