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

import { notasSemana, nota10 } from '../js/progress.js';
test('notas do check-in de 1 a 10 pelos registros da semana', () => {
  const days = {
    '2026-12-14': { meals: { a: { status: 'feita' } }, sono: 4, estresse: 2, horasSono: 7 },
    '2026-12-15': { meals: { a: { status: 'fora' } }, sono: 3, estresse: 4, sintomas: ['doce'] },
  };
  const wk = { inicio: '2026-12-14', fim: '2026-12-15', dias: 2, pct: 50, aguaOk: 1, exercicio: 2 };
  const n = notasSemana({ days, wk });
  assert.equal(n.adesao, 5);
  assert.equal(n.agua, 5);
  assert.equal(n.exercicio, 5);
  assert.equal(n.fome, 8);
  assert.ok(n.sono >= 1 && n.sono <= 10 && n.energia >= 1);
  assert.equal(nota10({ adesao: 4 }, 'adesao'), 8);
  assert.equal(nota10({ adesao: 4, escala: 10 }, 'adesao'), 4);
});
