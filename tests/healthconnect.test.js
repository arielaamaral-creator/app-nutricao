import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hcToOps } from '../js/healthconnect.js';

test('Health Connect vira operações de treino e passos', () => {
  const ops = hcToOps(
    [{ workoutType: 'strengthTraining', duration: 2700, totalEnergyBurned: 210.4, startDate: '2026-12-14T10:00:00Z', endDate: '2026-12-14T10:45:00Z', platformId: 'abc' },
     { workoutType: 'running', duration: 0, startDate: '2026-12-14T11:00:00Z', endDate: '2026-12-14T11:00:00Z', platformId: 'zero' }],
    [{ startDate: '2026-12-14T03:00:00Z', value: 8123.6 }, { startDate: '2026-12-15T03:00:00Z', value: 0 }],
  );
  assert.equal(ops.length, 2);
  assert.deepEqual(ops[0], { tipo: 'treino', id: 'hc_abc', inicio: '2026-12-14T10:00:00Z', atividade: 'musculacao', minutos: 45, kcal: 210, distanciaKm: null });
  assert.deepEqual(ops[1], { tipo: 'passos', lista: [{ id: 'hcdia_2026-12-14', inicio: '2026-12-14T03:00:00Z', n: 8124 }] });
});
