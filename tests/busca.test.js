import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setBase, searchBase, rankSearch, tokens } from '../js/basebr.js';
import { medidasDe, medidaPadrao, rotuloMedida, ehLiquido } from '../js/medidas.js';
import { offToFood } from '../js/lookup.js';
import { FOODS } from '../js/foods.js';

const rows = JSON.parse(fs.readFileSync(new URL('../data/alimentos-br.json', import.meta.url)));
setBase(rows);

test('base brasileira tem uns 2 mil alimentos genéricos com macros', () => {
  assert.ok(rows.length > 1800);
  for (const r of rows) {
    assert.equal(typeof r[1], 'string');
    assert.ok(r[3] >= 0 && r[3] < 950, r[1]);
    assert.ok(r[4] >= 0 && r[5] >= 0 && r[6] >= 0, r[1]);
  }
  assert.equal(new Set(rows.map((r) => r[0])).size, rows.length, 'ids únicos');
});

test('busca acha comida de verdade, sem acento, em qualquer ordem e no plural', () => {
  const nomes = (q) => searchBase(q, 8).map((f) => f.nome.toLowerCase());
  assert.ok(nomes('pao de queijo')[0].includes('queijo'));
  assert.ok(nomes('coxinha')[0].startsWith('coxinha'));
  assert.ok(nomes('peito de frango grelhado').some((n) => n.includes('frango') && n.includes('grelhado')));
  assert.ok(nomes('feijoada').length);
  assert.ok(nomes('ovos').some((n) => n.startsWith('ovo')));
  assert.ok(nomes('coca zero').some((n) => n.includes('coca')), 'zero acha diet/light');
  assert.ok(nomes('suco de laranja')[0].startsWith('suco de laranja'));
});

test('itens da tabela do app vêm antes da base quando o nome é parecido', () => {
  const app = FOODS.filter((f) => !f.receita);
  const r = rankSearch('arroz', [{ itens: app, bonus: 2, tipo: 'app' }, { itens: searchBase('arroz', 30), tipo: 'base' }], 10);
  assert.equal(r[0].tipo, 'app');
});

test('medidas caseiras que fazem sentido', () => {
  const nomesDe = (nome) => medidasDe({ nome }).map((m) => m.nome).join(' | ');
  assert.match(nomesDe('Arroz, tipo 1, cozido'), /colher de sopa cheia/);
  assert.match(nomesDe('Feijão, carioca, cozido'), /concha/);
  assert.match(nomesDe('Pão de queijo'), /unidade/);
  assert.match(nomesDe('Pizza muçarela'), /fatia/);
  assert.match(nomesDe('Ovo de galinha, com manteiga/óleo'), /unidade/);
  assert.match(nomesDe('Coca-cola tradicional'), /lata/);
  assert.match(nomesDe('Doce de leite diet'), /colher de sopa/);
  assert.match(nomesDe('Banana, prata, crua'), /unidade/);
  assert.match(nomesDe('Azeite, de oliva, extra virgem'), /colher de sopa/);
  assert.match(nomesDe('Coxinha de frango, frita'), /unidade média/);
});

test('bebida aceita ml; comida não', () => {
  assert.ok(ehLiquido({ nome: 'Suco de laranja' }));
  assert.ok(ehLiquido({ nome: 'Leite, de vaca, integral' }));
  assert.ok(ehLiquido({ nome: 'Cerveja, pilsen' }));
  assert.ok(!ehLiquido({ nome: 'Doce de leite' }));
  assert.ok(!ehLiquido({ nome: 'Arroz de leite' }));
  assert.ok(!ehLiquido({ nome: 'Pão de mel' }));
  assert.match(medidaPadrao({ nome: 'Suco de laranja' }).nome, /copo/, 'bebida começa no copo, não em 1 ml');
});

test('sempre dá para lançar em gramas, e a medida que o alimento já tinha vem primeiro', () => {
  const ms = medidasDe({ nome: 'Peito de frango grelhado', unidade: { nome: 'filé médio', g: 100 } });
  assert.equal(ms[0].id, 'g');
  assert.equal(ms[1].nome, 'filé médio');
  const prod = offToFood({ product_name: 'Iogurte X', nutriments: { 'energy-kcal_100g': 80, proteins_100g: 5 }, serving_quantity: 170, quantity: '170 g' });
  assert.equal(medidaPadrao(prod).g, 170);
  const suco = offToFood({ product_name: 'Suco Y', nutriments: { 'energy-kcal_100g': 40 }, quantity: '1 L' });
  assert.ok(suco.liquido && ehLiquido(suco));
});

test('rótulo da porção fala como gente', () => {
  assert.equal(rotuloMedida(2, { id: 'm1', nome: 'unidade média', g: 80 }), '2 unidades médias (160 g)');
  assert.equal(rotuloMedida(3, { id: 'm1', nome: 'colher de sopa cheia', g: 25 }), '3 colheres de sopa cheias (75 g)');
  assert.equal(rotuloMedida(1, { id: 'm1', nome: 'lata (350 ml)', g: 350 }), '1 lata (350 ml)');
  assert.equal(rotuloMedida(250, { id: 'ml', nome: 'ml', g: 1 }), '250 ml');
  assert.equal(rotuloMedida(0.5, { id: 'm1', nome: 'fatia média', g: 110 }), '0,5 fatia média (55 g)');
});

test('tokens ignoram acento e pontuação', () => {
  assert.deepEqual(tokens('Pão, de queijo (assado)'), ['pao', 'de', 'queijo', 'assado']);
});

import { alimentoDoRotulo, rotuloEstranho } from '../js/medidas.js';

test('cadastro pelo rótulo: valores por porção viram por 100 g e a porção vira medida', () => {
  const f = alimentoDoRotulo({ nome: 'Biscoito X', porcaoG: 30, porcaoNome: '6 biscoitos', base: 'porcao', kcal: 135, p: 2.1, c: 20, f: 5, fib: 0.9,
    medidas: [{ nome: '1 unidade', g: 5 }, { nome: '', g: 0 }] });
  assert.equal(f.kcal, 450);
  assert.equal(f.p, 7);
  assert.equal(f.fib, 3);
  const ms = medidasDe(f);
  assert.deepEqual(ms.map((m) => [m.nome, m.g]), [['gramas', 1], ['porção (6 biscoitos)', 30], ['unidade', 5]]);
  assert.equal(medidaPadrao(f).g, 30, 'começa em 1 porção');
  assert.ok(!rotuloEstranho(f));
});

test('cadastro pelo rótulo: por 100 g fica igual; bebida ganha ml; porção errada é avisada', () => {
  const s = alimentoDoRotulo({ nome: 'Suco Z', porcaoG: 200, porcaoUnid: 'ml', porcaoNome: '1 copo', base: '100', kcal: 40, p: 0, c: 10, f: 0 });
  assert.equal(s.kcal, 40);
  assert.ok(ehLiquido(s));
  assert.equal(medidaPadrao(s).nome, 'copo');
  const errado = alimentoDoRotulo({ nome: 'Y', porcaoG: 3, base: 'porcao', kcal: 120, p: 1, c: 20, f: 3 });
  assert.ok(rotuloEstranho(errado));
});
