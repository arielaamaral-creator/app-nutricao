import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planDay, substitutes, MEALS, recipeSuggestions, mealKind, buildRecipeCombo } from '../js/menu.js';
import { FOOD_BY_ID, setCustomFoods } from '../js/foods.js';
import { planDayCustom, recipeOption } from '../js/plan.js';
import { bookRecipeFood } from '../js/recipes.js';

const t = { kcal: 1700, p: 120, c: 180, f: 55 };
const meal = (id) => MEALS.find((m) => m.id === id);

test('café e lanches saem de combinações que fazem sentido, com porções reais', () => {
  const combos = MEALS.filter((m) => m.combos).flatMap((m) => m.combos.map((c) => Object.entries(c).filter(([k]) => !k.startsWith('_')).map(([, v]) => v).sort().join('+')));
  for (let i = 0; i < 21; i++) {
    const d = planDay(t, { date: `2026-12-${String(1 + i).padStart(2, '0')}`, meals: {}, extras: [] }, [], { receitasPorDia: 0 });
    for (const r of d.meals) {
      for (const it of r.plan.items) {
        if (it.food.id === 'tapioca') assert.ok(it.g >= 40, 'tapioca de verdade');
        if (it.food.id === 'iogurte') assert.ok(it.g <= 200, 'iogurte de no máximo um pote e pouco');
      }
      if (r.meal.combos) assert.ok(combos.includes(r.plan.items.map((x) => x.food.id).sort().join('+')), r.plan.items.map((x) => x.food.id).join('+'));
    }
  }
});

test('trocas continuam no mesmo papel do prato', () => {
  const ids = (id, g, m) => substitutes({ food: FOOD_BY_ID[id], g }, [], meal(m)).map((s) => s.food.id);
  assert.ok(!ids('tapioca', 45, 'cafe').includes('arroz'));
  assert.ok(ids('tapioca', 45, 'cafe').includes('paoFrances'));
  assert.ok(!ids('arroz', 120, 'almoco').includes('tapioca'));
  assert.ok(!ids('iogurte', 170, 'lancheTarde').includes('ovo'));
  assert.ok(!ids('frango', 100, 'jantar').includes('whey'));
});

test('sugere receitas que cabem na refeição, também no plano próprio', () => {
  setCustomFoods([], [
    bookRecipeFood({ id: 'l_a', nome: 'Panqueca de banana', livro: 'L', pagina: 1, categoria: 'cafe', macros: { kcal: 180, p: 12, c: 22, f: 5 } }),
    bookRecipeFood({ id: 'l_b', nome: 'Escondidinho', livro: 'L', pagina: 2, categoria: 'principal', macros: { kcal: 250, p: 25, c: 20, f: 8 } }),
  ]);
  assert.equal(mealKind({ id: 'x', nome: 'Café reforçado' }), 'cafe');
  assert.equal(mealKind({ id: 'x', nome: 'Refeição', hora: '13:00' }), 'principal');
  const cafe = recipeSuggestions({ id: 'cafe' }, { kcal: 360, p: 24 });
  assert.equal(cafe[0].food.id, 'r_l_a');
  // Panqueca de banana já tem fruta e proteína suficiente: fica só a receita, na medida da refeição.
  assert.equal(cafe[0].porcoes, 2);
  assert.ok(Math.abs(cafe[0].kcal - 360) < 60);
  assert.equal(recipeSuggestions({ id: 'almoco' }, { kcal: 500, p: 40 })[0].food.id, 'r_l_b');
  const plan = { ativo: true, refeicoes: [{ id: 'm1', nome: 'Café', hora: '07:00', opcoes: [{ id: 'o1', nome: 'Pão', itens: [{ foodId: 'paoFrances', g: 50 }] }] }] };
  const day = { date: '2026-12-15', meals: {}, receitas: { m1: 'r_l_a|200' } };
  assert.equal(recipeOption(day, 'm1').nome, 'Panqueca de banana');
  // No plano próprio, a receita é ajustada às calorias da opção do plano (pão francês 50 g ≈ 150 kcal).
  const tot = planDayCustom(plan, day).meals[0].total.kcal;
  assert.ok(tot > 100 && tot < 220, String(tot));
  setCustomFoods([], []);
});

test('questionário tira alérgenos, ajusta refeições e não apaga exclusões manuais', async () => {
  const { applyQuestionario, emptyQuestionario, questionarioTexto } = await import('../js/questionario.js');
  const st = { excluded: ['quiabo'], prefs: {}, receitasLivros: [{ id: 'l_x', nome: 'Bolo', ingredientesTexto: ['2 ovos', 'farinha de aveia'] }, { id: 'l_y', nome: 'Salada', ingredientesTexto: ['alface'] }] };
  applyQuestionario(st, { ...emptyQuestionario(), alergias: ['lactose'], restricoes: ['vegetariana'], respostas: { refeicoes: '4', jantar: 'lanche', cafe: 'doce' } });
  assert.ok(st.excluded.includes('quiabo') && st.excluded.includes('iogurte') && st.excluded.includes('frango'));
  assert.ok(!st.excluded.includes('r_l_x') && !st.excluded.includes('r_l_y'));
  assert.deepEqual(st.prefs.off, ['lancheManha']);
  assert.equal(st.prefs.jantarLanche, true);
  const d = planDay(t, { date: '2026-12-15', meals: {}, extras: [] }, st.excluded, { ...st.prefs, receitasPorDia: 0 });
  const ids = d.meals.flatMap((r) => r.plan.items.map((x) => x.food.id));
  assert.ok(!ids.some((id) => st.excluded.includes(id)), ids.join(','));
  assert.ok(!d.meals.some((r) => r.meal.id === 'lancheManha'));
  assert.ok(questionarioTexto(st.questionario).includes('lactose'));
  applyQuestionario(st, { ...emptyQuestionario(), alergias: ['ovo'] });
  assert.ok(!st.excluded.includes('iogurte') && st.excluded.includes('quiabo') && st.excluded.includes('r_l_x'));
});

test('treinos e passos do relógio pelo Health Webhook viram registros do dia', async () => {
  const { healthOps } = await import('../js/health.js');
  const { applyOps } = await import('../js/ops.js');
  const body = {
    timestamp: '2026-12-15T12:00:00-03:00', app_version: '1', timezone: 'America/Sao_Paulo',
    exercise: [{ type: 'RUNNING', start_time: '2026-12-15T07:00:00-03:00', end_time: '2026-12-15T07:40:00-03:00', duration_seconds: 2400, distance_meters: 5230, metadata: { id: 'ex1' } },
      { type: '70', start_time: '2026-12-15T18:00:00-03:00', end_time: '2026-12-15T19:00:00-03:00', duration_seconds: 3600, metadata: { id: 'ex2' } }],
    active_calories: [{ calories: 300, start_time: '2026-12-15T07:00:00-03:00', end_time: '2026-12-15T07:40:00-03:00' }],
    steps: [{ count: 4000, start_time: '2026-12-15T06:00:00-03:00', end_time: '2026-12-15T09:00:00-03:00', metadata: { id: 's1' } }, { count: 2500, start_time: '2026-12-15T10:00:00-03:00', end_time: '2026-12-15T11:00:00-03:00', metadata: { id: 's2' } }],
  };
  const ops = healthOps(body);
  assert.equal(ops.filter((o) => o.tipo === 'treino').length, 2);
  const st = { days: {}, checkins: [{ data: '2026-12-01', peso: 68 }] };
  applyOps(st, ops.map((op) => ({ op })));
  applyOps(st, healthOps(body).map((op) => ({ op }))); // repetir não duplica
  const days = Object.values(st.days);
  const acts = days.flatMap((d) => d.atividades || []);
  assert.equal(acts.length, 2);
  assert.equal(acts.find((a) => a.tipo === 'corrida').kcal, 300);
  assert.equal(acts.find((a) => a.tipo === 'corrida').distanciaKm, 5.2);
  assert.equal(acts.find((a) => a.tipo === 'musculacao').minutos, 60);
  assert.equal(days.reduce((a, d) => a + (d.passos || 0), 0), 6500);
  applyOps(st, healthOps({ deleted: [{ type: 'exercise', id: 'ex2' }] }).map((op) => ({ op })));
  assert.equal(Object.values(st.days).flatMap((d) => d.atividades || []).length, 1);
});

test('receita de almoço vira refeição completa: almôndega com macarrão e salada, lasanha só com salada', () => {
  setCustomFoods([], [
    bookRecipeFood({ id: 'l_alm', nome: 'Almôndegas recheadas com mussarela', livro: 'L', pagina: 1, categoria: 'principal', macros: { kcal: 280, p: 30, c: 8, f: 14 } }),
    bookRecipeFood({ id: 'l_las', nome: 'Lasanha de frango', livro: 'L', pagina: 2, categoria: 'principal', macros: { kcal: 300, p: 25, c: 30, f: 9 } }),
  ]);
  const alvo = { p: 40, c: 60, f: 15 };
  const alm = buildRecipeCombo(MEALS[2], FOOD_BY_ID.r_l_alm, alvo, {});
  const ids = alm.items.map((i) => i.food.id);
  assert.equal(ids[0], 'r_l_alm');
  assert.equal(alm.porcoes, 1);
  assert.ok(ids.includes('macarrao') && ids.includes('salada'), ids.join());
  assert.ok(!ids.includes('feijaoCarioca'), 'massa não vai com feijão');
  const las = buildRecipeCombo(MEALS[2], FOOD_BY_ID.r_l_las, alvo, {});
  assert.deepEqual(las.items.map((i) => i.food.id).filter((id) => id !== 'azeite'), ['r_l_las', 'salada']);
  const kcal = alvo.p * 4 + alvo.c * 4 + alvo.f * 9;
  for (const c of [alm, las]) assert.ok(Math.abs(c.total.kcal - kcal) / kcal < 0.25, String(c.total.kcal));
  setCustomFoods([], []);
});

test('nada repetido no prato: sem duas saladas, sem iogurte do lado de receita de iogurte', () => {
  // Ela tirou "legumes": o segundo vegetal do almoço vira outro legume cozido, nunca uma segunda salada.
  const excl = ['legumes', 'berinjela'];
  for (let i = 0; i < 14; i++) {
    const d = planDay(t, { date: `2026-12-${String(1 + i).padStart(2, '0')}`, meals: {}, extras: [] }, excl, { receitasPorDia: 0 });
    for (const r of d.meals) {
      const ids = r.plan.items.map((x) => x.food.id);
      assert.equal(new Set(ids).size, ids.length, ids.join('+'));
      for (const id of ['brocolis', 'abobrinha', 'vagem', 'legumes']) assert.ok(!ids.includes(id), id);
    }
  }
  setCustomFoods([], [
    bookRecipeFood({ id: 'l_iog', nome: 'Iogurte com frutas vermelhas e granola', livro: 'L', pagina: 1, categoria: 'cafe', macros: { kcal: 220, p: 10, c: 30, f: 6 } }),
    bookRecipeFood({ id: 'l_sal', nome: 'Salada de frango com grão-de-bico', livro: 'L', pagina: 2, categoria: 'salada', macros: { kcal: 300, p: 30, c: 20, f: 10 } }),
  ]);
  const cafe = buildRecipeCombo(meal('cafe'), FOOD_BY_ID.r_l_iog, { p: 30, c: 50, f: 10 }, {});
  assert.ok(!cafe.items.some((i) => /^iogurte/.test(i.food.id)), cafe.items.map((i) => i.food.id).join());
  const alm = buildRecipeCombo(meal('almoco'), FOOD_BY_ID.r_l_sal, { p: 40, c: 60, f: 15 }, {});
  assert.ok(!alm.items.some((i) => i.food.id === 'salada'), alm.items.map((i) => i.food.id).join());
  setCustomFoods([], []);
});

test('peito de peru (ultraprocessado) não entra sozinho no cardápio', () => {
  for (let i = 0; i < 60; i++) {
    const date = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
    for (const prefs of [{ receitasPorDia: 0 }, { receitasPorDia: 0, jantarLanche: true, sabor: 'salgado' }]) {
      const d = planDay(t, { date, meals: {}, extras: [] }, [], prefs);
      for (const r of d.meals) assert.ok(!r.plan.items.some((x) => x.food.id === 'peru'), `${date} ${r.meal.id}`);
    }
  }
  // Se ela escolher, vale.
  const d = planDay(t, { date: '2026-12-16', meals: {}, extras: [], overrides: { 'cafe.prot': 'peru' } }, [], { receitasPorDia: 0 });
  assert.ok(d.meals.find((r) => r.meal.id === 'cafe').plan.items.some((x) => x.food.id === 'peru'));
});

test('café e lanche vêm com uma gordura que completa (muçarela, requeijão, chia...) e ela pode tirar', () => {
  const comps = ['mucarela', 'requeijaoLight', 'manteiga', 'chia', 'pastaAmendoim', 'azeite'];
  let com = 0;
  for (let i = 0; i < 14; i++) {
    const d = planDay(t, { date: `2026-12-${String(1 + i).padStart(2, '0')}`, meals: {}, extras: [] }, [], { receitasPorDia: 0 });
    if (d.meals.find((r) => r.meal.id === 'cafe').plan.items.some((x) => comps.includes(x.food.id))) com++;
  }
  assert.ok(com >= 7, String(com));
  // Sem muçarela: a combinação continua, só sem o complemento.
  for (let i = 0; i < 14; i++) {
    const d = planDay(t, { date: `2026-12-${String(1 + i).padStart(2, '0')}`, meals: {}, extras: [] }, ['mucarela'], { receitasPorDia: 0 });
    for (const r of d.meals) assert.ok(!r.plan.items.some((x) => x.food.id === 'mucarela'));
  }
});
