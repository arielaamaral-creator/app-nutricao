import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajusteRitmo } from '../js/progress.js';
import { emptyQuestionario, excludedFrom, dislikedTerms } from '../js/questionario.js';
import { FOODS } from '../js/foods.js';

test('perder rápido demais sobe as calorias; peso parado desce; poucos dados não mexe', () => {
  const today = '2026-12-15';
  assert.equal(ajusteRitmo({ weights: [{ x: '2026-12-01', y: 70 }, { x: '2026-12-15', y: 67.6 }], objetivo: 'perder', today }).fator, 1.08);
  assert.equal(ajusteRitmo({ weights: [{ x: '2026-11-20', y: 70 }, { x: '2026-12-15', y: 70 }], objetivo: 'perder', today }).fator, 0.95);
  assert.equal(ajusteRitmo({ weights: [{ x: '2026-12-01', y: 70 }, { x: '2026-12-15', y: 69.5 }], objetivo: 'perder', today }).fator, 1);
  assert.equal(ajusteRitmo({ weights: [{ x: '2026-12-14', y: 70 }], objetivo: 'perder', today }).fator, 1);
});

test('alimentos que não gosta saem do cardápio (lista e texto)', () => {
  const f = FOODS.find((x) => !x.receita);
  const q = { ...emptyQuestionario(), naoGostaIds: [f.id], naoGosta: 'beterraba' };
  const ex = excludedFrom(q);
  assert.ok(ex.includes(f.id));
  const bet = FOODS.find((x) => /beterraba/i.test(x.nome));
  if (bet) assert.ok(ex.includes(bet.id));
  assert.ok(dislikedTerms(q).includes('beterraba'));
});
