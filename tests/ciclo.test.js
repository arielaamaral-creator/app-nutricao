import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duracaoCiclo, faseDoCiclo, adaptacaoCiclo } from '../js/ciclo.js';

test('fase do ciclo pela data e duração média', () => {
  const regs = [{ inicio: '2026-10-20', fim: '2026-10-24' }, { inicio: '2026-11-19', fim: '2026-11-23' }];
  assert.equal(duracaoCiclo(regs), 30);
  assert.equal(faseDoCiclo(regs, '2026-11-20').fase, 'menstrual');
  assert.equal(faseDoCiclo(regs, '2026-11-26').fase, 'folicular');
  assert.equal(faseDoCiclo(regs, '2026-12-05').fase, 'ovulatoria');
  assert.equal(faseDoCiclo(regs, '2026-12-12').fase, 'lutea');
  assert.equal(faseDoCiclo(regs, '2026-10-01'), null);
});

test('adaptação: folga na fase lútea e treino leve com cólica', () => {
  const a = adaptacaoCiclo({ fase: 'lutea' }, ['doce']);
  assert.equal(a.kcal, 150);
  const b = adaptacaoCiclo({ fase: 'menstrual' }, ['colica']);
  assert.equal(b.kcal, 0);
  assert.match(b.treino, /leve/);
});

import { planDay } from '../js/menu.js';
test('modo conforto: docinho no lanche da tarde e jantar aconchegante, dentro da meta', () => {
  const t = { kcal: 1800, p: 130, c: 190, f: 55 };
  const day = { date: '2026-12-15', meals: {}, extras: [] };
  const normal = planDay(t, day, [], { receitasPorDia: 0 });
  const conf = planDay(t, day, [], { receitasPorDia: 0, conforto: true, sabor: 'doce' });
  const lt = conf.meals.find((m) => m.meal.id === 'lancheTarde');
  assert.ok(lt.plan.items.some((i) => i.food.id === 'chocolateLeite' && i.g === 20));
  const jc = conf.meals.find((m) => m.meal.id === 'jantar').plan.items.find((i) => i.slot === 'carb');
  assert.ok(['macarrao', 'mandioquinha', 'batata', 'polenta', 'batataDoce'].includes(jc.food.id));
  assert.ok(Math.abs(conf.projected.kcal - normal.projected.kcal) < 200);
  assert.ok(!normal.meals.some((m) => m.plan?.items?.some((i) => i.food.id.startsWith('chocolate'))));
});

import { vontadesSemana, tomVontade } from '../js/vontades.js';
test('vontades: 2 livres por semana, depois fica firme', () => {
  const days = { '2026-12-10': { date: '2026-12-10', extras: [{ vontade: 'pizza' }] }, '2026-12-14': { date: '2026-12-14', extras: [{ vontade: 'sorvete' }, { nome: 'x' }] }, '2026-12-01': { date: '2026-12-01', extras: [{ vontade: 'bolo' }] } };
  assert.equal(vontadesSemana(days, '2026-12-15'), 2);
  assert.equal(tomVontade(0).nivel, 'livre');
  assert.equal(tomVontade(2).nivel, 'atencao');
  assert.equal(tomVontade(4).nivel, 'firme');
});

import { nivelEfetivo, desafioComeco } from '../js/activity.js';
test('nível de atividade sobe pelos treinos depois de 2 semanas e nunca fica abaixo do perfil', () => {
  const days = {};
  const add = (d) => { days[d] = { date: d, atividades: [{ kcal: 200, minutos: 40 }] }; };
  ['2026-12-01', '2026-12-03', '2026-12-05', '2026-12-08', '2026-12-10', '2026-12-12', '2026-12-15'].forEach(add);
  const n = nivelEfetivo('sedentario', days, '2026-12-15');
  assert.equal(n.nivel, 'moderado'); assert.ok(n.subiu);
  assert.equal(nivelEfetivo('intenso', days, '2026-12-15').nivel, 'intenso');
  assert.equal(nivelEfetivo('sedentario', { '2026-12-14': { atividades: [{}] } }, '2026-12-15').nivel, 'sedentario');
  assert.equal(desafioComeco({}, '2026-12-15').fase, 1);
});

import { adaptacaoCaneta, metasCaneta, diasDaDose } from '../js/caneta.js';
test('caneta: dia da dose, proteína mínima, menos gordura e piso de calorias', () => {
  const c = { usa: true, diaDose: 1 }; // segunda
  assert.equal(diasDaDose(c, '2026-12-14'), 0); // 14/12/2026 é segunda
  const ad = adaptacaoCaneta(c, '2026-12-15', ['nausea']);
  assert.ok(ad.posDose && ad.fatorGordura < 1);
  const t = metasCaneta({ kcal: 1100, p: 80, c: 100, f: 40 }, ad, 80, 'F');
  assert.equal(t.p, 128);
  assert.equal(t.f, 30);
  assert.equal(t.kcal, 1200);
  assert.equal(adaptacaoCaneta({ usa: false }, '2026-12-15'), null);
});

test('caneta: respeita as refeições escolhidas e deixa as principais menores', () => {
  const t = { kcal: 1600, p: 120, c: 160, f: 50 };
  const day = { date: '2026-12-15', meals: {}, extras: [] };
  const pl = planDay(t, day, [], { receitasPorDia: 0, caneta: true, off: ['lancheManha'] });
  assert.ok(!pl.meals.some((m) => m.meal.id === 'lancheManha'));
  assert.equal(pl.meals.length, 4);
  assert.equal(pl.meals.find((m) => m.meal.id === 'almoco').meal.share, 0.25);
});

import { sugerirSuplementos, suplementosPorRefeicao } from '../js/suplementos.js';
test('suplementos: sugestões pelo perfil e itens no cardápio descontando a meta', () => {
  const sg = sugerirSuplementos({ objetivo: 'perder', treinosSemana: 3, caneta: false, alergias: ['lactose'], restricoes: [] });
  assert.deepEqual(sg.map((x) => x.tipo), ['creatina', 'albumina']);
  assert.equal(sugerirSuplementos({ objetivo: 'perder', treinosSemana: 3, ja: new Set(['creatina', 'whey']) }).length, 0);
  const t = { kcal: 1800, p: 130, c: 190, f: 55 };
  const day = { date: '2026-12-15', meals: {}, extras: [] };
  const sup = suplementosPorRefeicao([{ tipo: 'whey', foodId: 'whey', g: 30, refeicao: 'lancheTarde' }, { tipo: 'creatina', foodId: 'creatina', g: 3, refeicao: 'lancheManha' }]);
  const pl = planDay(t, day, [], { receitasPorDia: 0, suplementos: sup, off: ['lancheManha'] });
  const lt = pl.meals.find((m) => m.meal.id === 'lancheTarde').plan.items;
  assert.ok(lt.some((i) => i.food.id === 'whey' && i.suplemento));
  assert.equal(lt.filter((i) => i.food.id === 'whey').length, 1);
  assert.ok(pl.meals.find((m) => m.meal.id === 'almoco').plan.items.some((i) => i.food.id === 'creatina'));
  assert.ok(Math.abs(pl.projected.kcal - t.kcal) < 250);
});
