import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACERVO, parseBookFile, bookRecipeFood, recipeFoods, searchBookRecipes } from '../js/recipes.js';
import { setCustomFoods, FOOD_BY_ID } from '../js/foods.js';
import { buildContext } from '../js/chatcoach.js';

const arquivo = {
  app: 'app-nutricao', tipo: 'receitas', versao: 1,
  receitas: [
    { id: 'l_1', nome: 'Salgado de abóbora', livro: 'Livro A', pagina: 80, categoria: 'principal', ingredientesTexto: ['600g de abóbora', '150g de muçarela'], macros: { kcal: 258, p: 12, c: 30, f: 11 } },
    { id: 'l_2', nome: 'Suco verde', livro: 'Livro B', pagina: 3, categoria: 'bebida', ingredientesTexto: ['1 folha de couve', '1/2 maçã'], macros: { kcal: 99, p: 0.8, c: 13.8, f: 5.2 }, estimado: true },
    { nome: 'Sem macros', livro: 'Livro B', ingredientesTexto: [] },
  ],
};

test('lê o arquivo de receitas e ignora as que não têm macros', () => {
  const r = parseBookFile(JSON.stringify(arquivo));
  assert.equal(r.receitas.length, 2);
  assert.equal(r.receitas[1].estimado, true);
  assert.ok(parseBookFile('{oops').erro);
  assert.ok(parseBookFile({ receitas: [] }).erro);
});

test('receita do livro vira alimento com 1 porção = macros do livro', () => {
  const [r] = parseBookFile(arquivo).receitas;
  const f = bookRecipeFood(r);
  assert.equal(f.id, 'r_l_1');
  assert.equal(f.kcal * f.unidade.g / 100, 258);
  setCustomFoods([], recipeFoods({ receitasLivros: [r] }));
  assert.ok(FOOD_BY_ID.r_l_1);
  assert.ok(FOOD_BY_ID.r_b_crepioca, 'receitas do app continuam');
});

test('busca por nome, ingrediente (sem acento) e filtros', () => {
  const { receitas } = parseBookFile(arquivo);
  assert.deepEqual(searchBookRecipes(receitas, 'abobora').map((r) => r.id), ['l_1']);
  assert.deepEqual(searchBookRecipes(receitas, 'couve').map((r) => r.id), ['l_2']);
  assert.equal(searchBookRecipes(receitas, '', { livro: 'Livro B' }).length, 1);
  assert.equal(searchBookRecipes(receitas, '', { categoria: 'principal' })[0].id, 'l_1');
});

test('contexto do nutri não lista as receitas dos livros, só avisa que existem', () => {
  const { receitas } = parseBookFile(arquivo);
  setCustomFoods([], recipeFoods({ receitasLivros: receitas }));
  const ctx = buildContext({ state: { profile: {}, receitasLivros: receitas, prefs: {}, excluded: [] }, ev: null, targets: null, recentDays: [], today: '2026-12-15' });
  assert.ok(!ctx.includes('r_l_1'));
  assert.ok(ctx.includes(`${ACERVO.length + 2} receitas no acervo`));
  assert.ok(!ctx.includes(ACERVO[0].id));
});

test('cardápio automático inclui 1 receita do livro por dia e respeita "sem receita"', async () => {
  const { planDay } = await import('../js/menu.js');
  const receitas = [];
  for (let i = 0; i < 20; i++) {
    receitas.push({ id: `l_c${i}`, nome: `Café ${i}`, livro: 'A', categoria: 'cafe', ingredientesTexto: [], macros: { kcal: 300 + i * 10, p: 20, c: 30, f: 10 } });
    receitas.push({ id: `l_p${i}`, nome: `Prato ${i}`, livro: 'A', categoria: 'principal', ingredientesTexto: [], macros: { kcal: 450 + i * 10, p: 35, c: 40, f: 15 } });
  }
  setCustomFoods([], recipeFoods({ receitasLivros: receitas }));
  const t = { kcal: 2000, p: 120, c: 220, f: 65 };
  const com = (d, prefs = {}, extra = {}) => planDay(t, { date: d, meals: {}, extras: [], ...extra }, [], prefs).meals.filter((m) => m.plan?.receita);
  for (const d of ['2026-12-15', '2026-12-16', '2026-12-17']) assert.equal(com(d).length, 1, d);
  assert.equal(com('2026-12-15', { receitasPorDia: 2 }).length, 2);
  assert.equal(com('2026-12-15', { receitasPorDia: 0 }).length, 0);
  const meal = com('2026-12-15')[0];
  assert.ok(meal.plan.auto);
  assert.equal(com('2026-12-15', {}, { receitas: { [meal.meal.id]: '' } }).length, 0);
  setCustomFoods([], []);
  assert.equal(com('2026-12-15').length, 0, 'sem receitas importadas, nada muda');
});

test('plano gerado tem várias opções por refeição, uma com receita, e o nutri pode trocar uma opção', async () => {
  const { generatePlan, planText } = await import('../js/plan.js');
  const { applyOp } = await import('../js/ops.js');
  const receitas = [];
  for (let i = 0; i < 20; i++) {
    receitas.push({ id: `l_c${i}`, nome: `Café ${i}`, livro: 'A', categoria: 'cafe', ingredientesTexto: [], macros: { kcal: 300 + i * 10, p: 20, c: 30, f: 10 } });
    receitas.push({ id: `l_p${i}`, nome: `Prato ${i}`, livro: 'A', categoria: 'principal', ingredientesTexto: [], macros: { kcal: 450 + i * 10, p: 35, c: 40, f: 15 } });
  }
  setCustomFoods([], recipeFoods({ receitasLivros: receitas }));
  const plan = generatePlan({ kcal: 2000, p: 120, c: 220, f: 65 }, { date: '2026-12-15', opcoes: 3 });
  assert.equal(plan.refeicoes.length, 5);
  for (const m of plan.refeicoes) assert.ok(m.opcoes.length >= 2, m.nome);
  const almoco = plan.refeicoes.find((m) => m.id === 'almoco');
  assert.equal(FOOD_BY_ID[almoco.opcoes.at(-1).itens[0].foodId].categoria, 'principal');
  assert.match(planText(plan), /Almoço \[almoco\]/);
  const state = { plan };
  applyOp(state, { tipo: 'opcao', refeicao: 'almoco', numero: 1, nome: 'Marmita', itens: [{ foodId: 'arroz', g: 100 }] });
  assert.equal(state.plan.refeicoes.find((m) => m.id === 'almoco').opcoes[0].nome, 'Marmita');
  applyOp(state, { tipo: 'opcao', refeicao: 'almoco', numero: 0, nome: 'Nova', itens: [{ foodId: 'ovo', g: 100 }] });
  assert.equal(state.plan.refeicoes.find((m) => m.id === 'almoco').opcoes.length, 4);
  setCustomFoods([], []);
});
