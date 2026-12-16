import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bodyDensity, siri, mifflin, katchMcArdle, navyBodyFat, evaluate, dailyTargets, ageFrom } from '../js/calc.js';
import { planDay, buildMeal, MEALS, estimateOut, portionLabel } from '../js/menu.js';
import { FOOD_BY_ID } from '../js/foods.js';

const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} não está a ${tol} de ${b}`);

test('idade considera se já fez aniversário', () => {
  assert.equal(ageFrom('1990-12-20', new Date('2026-12-15T12:00:00')), 35);
  assert.equal(ageFrom('1990-12-10', new Date('2026-12-15T12:00:00')), 36);
});

test('Jackson-Pollock 3 dobras + Siri (mulher)', () => {
  // soma 68 mm, 36 anos -> densidade ≈ 1,0376 -> ≈ 27,1% de gordura
  const d = bodyDensity('jp3', 'F', 68, 36);
  close(d, 1.0376, 0.0002);
  close(siri(d), 27.06, 0.1);
});

test('Jackson-Pollock 7 dobras (homem)', () => {
  // soma 100 mm, 30 anos -> densidade = 1,112 - 0,043499 + 0,0055 - 0,0086478
  close(bodyDensity('jp7', 'M', 100, 30), 1.0653532, 1e-6);
});

test('Mifflin-St Jeor e Katch-McArdle', () => {
  assert.equal(mifflin('F', 68, 165, 36), 680 + 1031.25 - 180 - 161);
  assert.equal(mifflin('M', 80, 180, 30), 800 + 1125 - 150 + 5);
  close(katchMcArdle(50), 1450, 1e-9);
});

test('Marinha dos EUA retorna valor plausível', () => {
  const v = navyBodyFat('F', 165, 32, 76, 100);
  assert.ok(v > 20 && v < 35, String(v));
  assert.equal(navyBodyFat('M', 180, 40, 38), null);
});

const profile = { sexo: 'F', nascimento: '1990-05-10', altura: 165, atividade: 'moderado', objetivo: 'perder' };
const assessment = { data: '2026-12-15', peso: 68, protocolo: 'jp3', dobras: { triceps: 22, suprailiaca: 18, coxa: 28 }, circ: { cintura: 76, quadril: 100 } };

test('avaliação completa usa Katch-McArdle quando há massa magra', () => {
  const r = evaluate(profile, assessment);
  close(r.percGordura, 27.06, 0.1);
  close(r.massaMagra + r.massaGorda, 68, 1e-9);
  assert.equal(r.tmb, r.tmbKatch);
  close(r.get, r.tmb * 1.55, 1e-9);
});

test('sem dobras nem pescoço cai no Mifflin', () => {
  const r = evaluate(profile, { data: '2026-12-15', peso: 68, protocolo: 'nenhum', circ: {} });
  assert.equal(r.percGordura, undefined);
  assert.equal(r.tmb, r.tmbMifflin);
});

test('metas: déficit de até 500 kcal, piso seguro e macros fecham as calorias', () => {
  const r = evaluate(profile, assessment);
  const t = dailyTargets(r, 'perder');
  assert.ok(t.kcal >= 1200);
  assert.ok(t.kcal >= r.get - 500 - 1 && t.kcal <= r.get - 400);
  close(t.p * 4 + t.c * 4 + t.f * 9, t.kcal, 1e-6);
  const treino = dailyTargets(r, 'perder', 'treino');
  const descanso = dailyTargets(r, 'perder', 'descanso');
  assert.ok(treino.kcal > t.kcal && descanso.kcal < t.kcal);
});

test('cardápio do dia fica perto da meta', () => {
  const r = evaluate(profile, assessment);
  const t = dailyTargets(r, 'perder');
  for (const date of ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']) {
    const plan = planDay(t, { date, meals: {} });
    const err = Math.abs(plan.projected.kcal - t.kcal) / t.kcal;
    assert.ok(err < 0.12, `${date}: ${plan.projected.kcal} vs ${t.kcal}`);
    close(plan.projected.p, t.p, t.p * 0.15);
  }
});

test('refeição pulada redistribui para as pendentes', () => {
  const r = evaluate(profile, assessment);
  const t = dailyTargets(r, 'manter');
  const base = planDay(t, { date: '2026-12-15', meals: {} });
  const skipped = planDay(t, { date: '2026-12-15', meals: { cafe: { status: 'pulada', eaten: { kcal: 0, p: 0, c: 0, f: 0 } } } });
  const almocoBase = base.meals.find((m) => m.meal.id === 'almoco').plan.total.kcal;
  const almocoSkip = skipped.meals.find((m) => m.meal.id === 'almoco').plan.total.kcal;
  assert.ok(almocoSkip > almocoBase);
});

test('refeição fora de casa reduz o que sobra', () => {
  const r = evaluate(profile, assessment);
  const t = dailyTargets(r, 'manter');
  const out = planDay(t, { date: '2026-12-15', meals: { almoco: { status: 'fora', outKcal: 1200, eaten: estimateOut(1200, t) } } });
  close(out.consumed.kcal, 1200, 1e-9);
  // A meta do jantar diminui (o prato em si respeita porções mínimas de verdade).
  const kc = (m) => m.target.p * 4 + m.target.c * 4 + m.target.f * 9;
  const jantar = kc(out.meals.find((m) => m.meal.id === 'jantar'));
  const jantarBase = kc(planDay(t, { date: '2026-12-15', meals: {} }).meals.find((m) => m.meal.id === 'jantar'));
  assert.ok(jantar < jantarBase);
  const total = (d) => d.meals.filter((m) => m.plan && m.status === 'pendente').reduce((a, m) => a + m.plan.total.kcal, 0);
  assert.ok(total(out) < total(planDay(t, { date: '2026-12-15', meals: {} })));
});

test('alimento excluído não aparece no cardápio', () => {
  const r = evaluate(profile, assessment);
  const t = dailyTargets(r, 'manter');
  const excluded = ['frango', 'ovo', 'arroz'];
  for (const date of ['2026-12-15', '2026-12-16', '2026-12-17']) {
    const plan = planDay(t, { date, meals: {} }, excluded);
    for (const m of plan.meals) for (const it of m.plan.items) assert.ok(!excluded.includes(it.food.id), it.food.id);
  }
});

test('troca escolhida pela usuária é respeitada', () => {
  const meal = MEALS.find((m) => m.id === 'almoco');
  const foods = { veg1: FOOD_BY_ID.salada, veg2: FOOD_BY_ID.legumes, leg: FOOD_BY_ID.feijaoPreto, prot: FOOD_BY_ID.tilapia, carb: FOOD_BY_ID.batataDoce, gord: FOOD_BY_ID.azeite };
  const built = buildMeal(meal, { p: 40, c: 60, f: 15 }, foods);
  assert.ok(built.items.some((i) => i.food.id === 'tilapia'));
  assert.ok(built.items.some((i) => i.food.id === 'batataDoce'));
});

test('rótulo de porção em medida caseira', () => {
  assert.equal(portionLabel(FOOD_BY_ID.ovo, 100), '2 unidades (100 g)');
  assert.equal(portionLabel(FOOD_BY_ID.arroz, 100), '100 g (≈ 4 colheres de sopa cheias)');
  assert.equal(portionLabel(FOOD_BY_ID.leite, 200), '200 ml (≈ 1 copo)');
});

test('mulher com obesidade: Mifflin, peso ajustado e meta de emagrecimento realista', () => {
  // Caso real: 85,1 kg, 1,62 m, 32 anos, 29,9% de gordura estimada, atividade leve.
  const prof = { sexo: 'F', nascimento: '1994-08-10', altura: 162, atividade: 'leve', objetivo: 'perder' };
  const r = evaluate(prof, { data: '2026-12-16', peso: 85.1, protocolo: 'nenhum', circ: { pescoco: 34, cintura: 92, quadril: 112 } });
  assert.ok(r.imc >= 30);
  assert.equal(r.tmb, r.tmbMifflin);
  close(r.tmb, 1542.5, 1);
  close(r.pesoRef, 70.5, 0.3);
  const t = dailyTargets(r, 'perder');
  close(t.kcal, r.get - 500, 1);
  assert.ok(t.kcal < 1700 && t.kcal >= 1200, String(t.kcal));
  assert.ok(t.p >= 100 && t.p <= 125, String(t.p));
  assert.ok(t.f <= 60, String(t.f));
});

test('piso de 1200 kcal para mulher pequena e sedentária', () => {
  const prof = { sexo: 'F', nascimento: '1960-01-01', altura: 150, atividade: 'sedentario', objetivo: 'perder' };
  const r = evaluate(prof, { data: '2026-12-16', peso: 52, protocolo: 'nenhum', circ: {} });
  assert.ok(dailyTargets(r, 'perder', 'descanso').kcal >= 1200 - 1);
});

import { objetivoDe, escolhasDe, previsaoMeta, direcao } from '../js/calc.js';
test('objetivos combinados viram um cálculo coerente', () => {
  assert.equal(objetivoDe(['emagrecer']), 'perder');
  assert.equal(objetivoDe(['emagrecer', 'massa']), 'recompor');
  assert.equal(objetivoDe(['engordar', 'massa']), 'ganhar');
  assert.equal(objetivoDe(['engordar']), 'engordar');
  assert.equal(objetivoDe(['manter', 'massa']), 'tonificar');
  assert.equal(objetivoDe([]), 'manter');
  for (const k of ['perder', 'manter', 'ganhar', 'recompor', 'tonificar', 'engordar']) assert.equal(objetivoDe(escolhasDe(k)), k);
  assert.equal(direcao('recompor'), 'perder');
  assert.equal(direcao('engordar'), 'ganhar');
  const prof = { sexo: 'F', nascimento: '1994-08-10', altura: 162, atividade: 'moderado' };
  const r = evaluate(prof, { data: '2026-12-16', peso: 70, protocolo: 'nenhum', circ: {} });
  const perder = dailyTargets(r, 'perder'), recompor = dailyTargets(r, 'recompor'), manter = dailyTargets(r, 'manter');
  assert.ok(perder.kcal < recompor.kcal && recompor.kcal < manter.kcal, `${perder.kcal} ${recompor.kcal} ${manter.kcal}`);
  assert.ok(recompor.p > perder.p);
  assert.ok(dailyTargets(r, 'tonificar').p > manter.p);
  assert.ok(dailyTargets(r, 'engordar').kcal > dailyTargets(r, 'ganhar').kcal);
});

test('peso-meta: prazo no ritmo do plano e avisos', () => {
  const r = previsaoMeta({ peso: 85, meta: 75, altura: 162, kcalDia: 1600, gasto: 2100 });
  assert.equal(r.falta, -10);
  assert.ok(r.kgSemana < 0 && r.semanas >= 20 && r.semanas <= 24, String(r.semanas));
  assert.ok(previsaoMeta({ peso: 60, meta: 45, altura: 162, kcalDia: 1600, gasto: 2100 }).avisos.some((a) => /18,5/.test(a)));
  assert.ok(previsaoMeta({ peso: 85, meta: 75, altura: 162, kcalDia: 2300, gasto: 2100 }).avisos.length === 1);
  assert.ok(previsaoMeta({ peso: 75.2, meta: 75, altura: 162, kcalDia: 1600, gasto: 2100 }).chegou);
});
