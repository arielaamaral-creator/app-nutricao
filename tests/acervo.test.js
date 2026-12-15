import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ACERVO, BOOK_CATEGORIES, bookRecipes, importedRecipes, numeroFicha, parseBookFile, recipeFoods, searchBookRecipes } from '../js/recipes.js';
import { loadFoods } from '../js/snapshot.js';
import { FOOD_BY_ID } from '../js/foods.js';
import { recipeSuggestions } from '../js/menu.js';
import { exportJson, importJson } from '../js/store.js';

test('acervo tem 1.468 fichas válidas, oito categorias e 455 páginas no PDF', () => {
  assert.equal(ACERVO.length, 1468);
  assert.equal(new Set(ACERVO.map(r => r.id)).size, ACERVO.length);
  assert.deepEqual(parseBookFile(ACERVO).receitas, ACERVO);
  assert.deepEqual(new Set(ACERVO.map(r => r.categoria)), new Set(Object.keys(BOOK_CATEGORIES)));
  assert.equal(ACERVO.at(-1).pagina, 455);
  for (const [i, r] of ACERVO.entries()) {
    assert.equal(numeroFicha(r.id), i + 1);
    assert.ok(r.ingredientesTexto.length && r.pagina > 0 && r.pagina <= 455 && !r.link);
    assert.equal(r.livro, 'Meu livro de receitas');
  }
});

test('busca por ingrediente sem acento, categorias e nomes repetidos', () => {
  const results = searchBookRecipes(ACERVO, 'abobora');
  assert.ok(results.some(r => !r.nome.toLowerCase().includes('abóbora') && r.ingredientesTexto.join(' ').toLowerCase().includes('abóbora')));
  assert.equal(searchBookRecipes(ACERVO,'',{categoria:'outros'}).length,19);
  assert.equal(searchBookRecipes(ACERVO, 'abacate e ovos').filter(r=>r.nome==='Abacate e Ovos').length,2);
});

test('importação repetida não duplica receitas e a remoção preserva o livro e as receitas pessoais', () => {
  const outra = {...ACERVO[0], id:'l_extra', nome:'Outra receita'};
  const state = { receitasLivros: [...ACERVO, outra, outra], receitas: [{id:'u1',nome:'Pessoal', ingredientes:[['ovo',50]]}] };
  assert.deepEqual(importedRecipes(state), [outra]);
  assert.equal(bookRecipes(state).length,1469);
  assert.equal(recipeFoods(state).length, 1469+8+1);
  state.receitasLivros=[];
  loadFoods(state);
  assert.ok(FOOD_BY_ID.r_u1 && FOOD_BY_ID.r_b_crepioca && !FOOD_BY_ID.r_l_extra);
  assert.equal(FOOD_BY_ID['r_'+ACERVO[0].id].kcal,ACERVO[0].macros.kcal);
});

test('favoritos ficam no backup sem copiar o conteúdo do livro ou mudar a frequência escolhida', () => {
  const state={profile:{},receitasFavoritas:[ACERVO[9].id]};
  loadFoods(state);
  assert.equal(state.prefs.receitasPorDia,0);
  state.prefs.receitasPorDia=2;
  const json=exportJson(state);
  assert.ok(!json.includes('ingredientesTexto'));
  const restored=importJson(json);
  loadFoods(restored);
  assert.equal(restored.prefs.receitasPorDia,2);
  assert.equal(bookRecipes(restored).length,1468);
  assert.deepEqual(restored.receitasFavoritas,state.receitasFavoritas);
});

test('preferências antigas se aplicam ao livro ao carregar, sem alterar exclusões manuais', () => {
  const state={questionario:{respondido:'2026-01-01',alergias:['ovo'],auto:[]},excluded:['arroz'], prefs:{off:['cafe']}};
  loadFoods(state);
  assert.ok(state.excluded.includes('r_'+ACERVO[0].id));
  assert.ok(state.excluded.includes('arroz'));
  assert.deepEqual(state.prefs.off,['cafe']);
  const sugs = recipeSuggestions({id:'cafe'}, {kcal:300,p:15}, 1,state.excluded);
  assert.ok(sugs.length && sugs.every(r=>!state.excluded.includes(r.food.id)));
  const before=JSON.stringify(state);
  loadFoods(state);
  assert.equal(JSON.stringify(state),before);
});

test('o cache do app contém os módulos e o estilo do acervo, sem o PDF', () => {
  const sw=readFileSync(new URL('../sw.js', import.meta.url),'utf8');
  const paths=[...sw.match(/const ASSETS = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  for(const name of ['js/acervo.js','acervo.css']) assert.ok(paths.includes(name));
  assert.ok(!paths.some((p)=>p.endsWith('.pdf')));
  for(const name of paths) assert.ok(existsSync(new URL('../'+name,import.meta.url)),name);
});
