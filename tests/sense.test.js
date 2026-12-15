import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planDay, substitutes, MEALS, recipeSuggestions, mealKind } from '../js/menu.js';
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
  assert.equal(cafe[0].porcoes, 2);
  assert.equal(recipeSuggestions({ id: 'almoco' }, { kcal: 500, p: 40 })[0].food.id, 'r_l_b');
  const plan = { ativo: true, refeicoes: [{ id: 'm1', nome: 'Café', hora: '07:00', opcoes: [{ id: 'o1', nome: 'Pão', itens: [{ foodId: 'paoFrances', g: 50 }] }] }] };
  const day = { date: '2026-12-15', meals: {}, receitas: { m1: 'r_l_a|200' } };
  assert.equal(recipeOption(day, 'm1').nome, 'Panqueca de banana');
  assert.equal(Math.round(planDayCustom(plan, day).meals[0].total.kcal), 360);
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
