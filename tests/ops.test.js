import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyOps } from '../js/ops.js';
import { toProposal } from '../js/chatcoach.js';
import { buildDemo } from '../js/demo.js';
import { menuText, currentEvaluation, targetsFor, loadFoods } from '../js/snapshot.js';

test('operações do conector entram no estado do app', () => {
  const s = buildDemo('2026-12-15');
  s.excluded ||= [];
  loadFoods(s);
  const p = toProposal('excluir_alimentos', { ids: ['tilapia'], motivo: 'x' }, s);
  const n = s.checkins.length;
  const textos = applyOps(s, [
    { id: '1', op: { tipo: 'proposta', proposta: p } },
    { id: '2', op: { tipo: 'agua', data: '2026-12-15', ml: 300 } },
    { id: '3', op: { tipo: 'peso', data: '2026-12-15', kg: 68.1 } },
    { id: '4', op: { tipo: 'nota', data: '2026-12-15', texto: 'Treina cedo' } },
  ]);
  assert.equal(textos.length, 4);
  assert.ok(s.excluded.includes('tilapia'));
  assert.ok(s.days['2026-12-15'].agua >= 300);
  assert.equal(s.checkins.length, n + 1);
  assert.equal(s.nutriNotas.at(-1).texto, 'Treina cedo');
  assert.equal(currentEvaluation(s).peso, 68.1);
});

test('cardápio em texto respeita os combinados', () => {
  const s = buildDemo('2026-12-15');
  s.excluded = ['tilapia'];
  s.prefs = { off: ['lancheManha'] };
  loadFoods(s);
  const t = menuText(s, '2026-12-20');
  assert.ok(!t.includes('Lanche da manhã'));
  assert.ok(!t.includes('Tilápia'));
  assert.match(t, /Previsto no dia/);
  assert.ok(targetsFor(s, currentEvaluation(s), null).kcal > 1000);
});
