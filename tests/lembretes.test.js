import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lastOccurrence, nextOccurrence, checkinDue, describe } from '../js/lembretes.js';

const cfg = { dia: 1, hora: '09:30', ativo: true }; // segunda

test('última e próxima ocorrência', () => {
  const now = new Date(2026, 11, 15, 10, 0); // terça 15/12
  const last = lastOccurrence(cfg, now);
  assert.equal(last.getDate(), 14); assert.equal(last.getHours(), 9); assert.equal(last.getMinutes(), 30);
  assert.equal(nextOccurrence(cfg, now).getDate(), 21);
  const before = new Date(2026, 11, 14, 9, 0); // segunda antes da hora
  assert.equal(lastOccurrence(cfg, before).getDate(), 7);
});

test('check-in pendente só até 3 dias e se não foi feito', () => {
  const now = new Date(2026, 11, 15, 10, 0);
  assert.equal(checkinDue(cfg, [], now), true);
  assert.equal(checkinDue(cfg, [{ data: '2026-12-14' }], now), false);
  assert.equal(checkinDue(cfg, [{ data: '2026-12-10' }], now), true);
  assert.equal(checkinDue(cfg, [], new Date(2026, 11, 18, 10, 0)), false);
  assert.equal(checkinDue({ dia: '' }, [], now), false);
  assert.equal(describe(cfg), 'Segunda, às 09:30');
});
