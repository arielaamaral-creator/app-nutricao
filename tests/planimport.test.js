import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePlanText, parseQuantity, matchFood } from '../js/planimport.js';
import { FOODS } from '../js/foods.js';

// Exemplo inventado, no formato comum de PDFs de planos alimentares.
const TEXTO = `Plano alimentar
Dia 1.800 kcal Proteína 150 g Carboidrato 200 g Gordura 50 g
07:00 Café da manhã 2 opções
Opção 1 300 kcal
Pão de forma integral 2 fatias · 50g
Ovo de galinha 2 unidades (100g)
Opção 2 250 kcal
Banana 1 unidade · 100g
Iogurte natural desnatado 1 pote · 170g
Modo de preparo:
Misture tudo e sirva.
Nutri Fulana · página 1 de 2
12:30 Almoço
Opção 1 500 kcal
Arroz branco cozido 4 colheres de sopa cheias (100g)
ou Batata doce cozida 3 fatias (150g) · Macarrão cozido 3 colheres de arroz (100g) ·
Mandioca cozida 4 colheres (100g)
Feijão carioca cozido 1 concha pequena (80g)
Peito de frango grelhado 1 filé médio · 120g
16:00 Lanche 1 - Doce gelado
Morango 10 unidades · 120g
`;

test('importar plano: refeições, opções e quantidades', () => {
  const r = parsePlanText(TEXTO, FOODS);
  assert.deepEqual(r.refeicoes.map((m) => m.nome), ['Café da manhã', 'Almoço', 'Lanche 1']);
  assert.equal(r.refeicoes[0].hora, '07:00');
  assert.equal(r.refeicoes[0].opcoes.length, 2);
  const cafe1 = r.refeicoes[0].opcoes[0].itens;
  assert.equal(cafe1[0].g, 50);
  assert.equal(cafe1[1].g, 100);
  assert.ok(cafe1.every((it) => it.foodId), 'café reconhecido');
  const almoco = r.refeicoes[1].opcoes[0].itens.map((it) => it.nome);
  assert.equal(almoco.length, 3, 'linhas "ou" ficam de fora: ' + almoco.join(', '));
  assert.ok(!almoco.some((n) => /mandioca|macarr/i.test(n)));
  assert.equal(r.refeicoes[2].opcoes[0].nome, 'Doce gelado');
});

test('quantidade: usa o último peso em gramas', () => {
  assert.equal(parseQuantity('Iogurte 15g 1 pote · 160g').grams, 160);
  assert.equal(parseQuantity('Queijo 1½ fatia média').count, 1.5);
});

test('nomes comuns do plano ligam ao alimento certo', () => {
  assert.equal(matchFood('Frango desfiado', FOODS)?.nome, 'Peito de frango grelhado');
  assert.match(matchFood('Rap10 Fit', FOODS)?.nome || '', /Wrap/);
  assert.equal(matchFood('Xarope qualquer', FOODS), null);
});
