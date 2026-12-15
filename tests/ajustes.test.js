import test from 'node:test';
import assert from 'node:assert/strict';
import { suplementoManualFood, registrarSuplementosManuais, suplementosPorRefeicao } from '../js/suplementos.js';
import { sintomasDoRemedio, adaptacaoCaneta, SINTOMAS_CANETA } from '../js/caneta.js';
import { macrosOf } from '../js/menu.js';

test('suplemento manual vira alimento com calorias por unidade', () => {
  const s = { tipo: 'c_spx', foodId: 'c_spx', manual: { nome: 'Glutamina', unidade: 'scoop', kcal: 20, p: 5 }, g: 2, refeicao: 'cafe', ativo: true };
  const f = suplementoManualFood(s);
  assert.equal(f.nome, 'Glutamina');
  assert.equal(f.unidade.nome, 'scoop');
  const m = macrosOf(f, s.g);
  assert.equal(Math.round(m.kcal), 40);
  assert.equal(Math.round(m.p), 10);
  const idx = {};
  registrarSuplementosManuais([s, { tipo: 'creatina', foodId: 'creatina', g: 3 }], idx);
  assert.deepEqual(Object.keys(idx), ['c_spx']);
  assert.deepEqual(suplementosPorRefeicao([s]).cafe, [{ foodId: 'c_spx', g: 2 }]);
});

test('sintomas da caneta: comuns do remédio primeiro, gases no Mounjaro', () => {
  const { comuns, resto } = sintomasDoRemedio('Mounjaro (tirzepatida)');
  assert.ok(comuns.includes('gases'));
  assert.equal(comuns.length + resto.length, Object.keys(SINTOMAS_CANETA).length);
  assert.equal(sintomasDoRemedio('Outro').comuns.length, 0);
  const ad = adaptacaoCaneta({ usa: true, diaDose: '' }, '2026-12-15', ['gases']);
  assert.match(ad.dicas[0], /Gases/);
});
