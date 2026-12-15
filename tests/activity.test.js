import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateKcal, activityBonus, fromStrava } from '../js/activity.js';

test('estimativa por MET', () => {
  assert.equal(estimateKcal('corrida', 30, 60), 270);
  assert.equal(estimateKcal('xyz', 60, 70), 350);
});

test('metade das calorias do treino volta para a meta', () => {
  assert.equal(activityBonus({ atividades: [{ kcal: 300 }, { kcal: 101 }] }), 201);
  assert.equal(activityBonus({}), 0);
});

test('atividade do Strava vira treino do app', () => {
  const a = fromStrava({ id: 42, name: 'Corrida matinal', sport_type: 'Run', moving_time: 1800, distance: 5230, calories: 312.4, start_date_local: '2026-12-14T06:30:00Z' }, 65);
  assert.deepEqual([a.id, a.tipo, a.minutos, a.kcal, a.distanciaKm, a.data], ['st42', 'corrida', 30, 312, 5.2, '2026-12-14']);
  const b = fromStrava({ id: 7, type: 'WeightTraining', moving_time: 3600, start_date_local: '2026-12-13T18:00:00Z' }, 60);
  assert.equal(b.tipo, 'musculacao');
  assert.equal(b.kcal, 300);
});
