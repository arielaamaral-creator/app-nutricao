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
