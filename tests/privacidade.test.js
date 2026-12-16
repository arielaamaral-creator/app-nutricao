import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoMinimo, mesclarMinimo } from '../js/privacidade.js';
import { buildDemo } from '../js/demo.js';
import { currentEvaluation, targetsFor, emptyDay } from '../js/snapshot.js';

const HOJE = '2026-12-16';

test('convidada: só o mínimo vai para o servidor, e as metas continuam iguais', () => {
  const s = buildDemo(HOJE);
  s.profile.foto = 'data:image/jpeg;base64,xxx';
  s.fotosCorpo = [{ id: 'f', img: 'data:...' }];
  s.ciclo = { registros: [{ inicio: '2026-12-01' }] };
  s.caneta = { usa: true, remedio: 'mounjaro' };
  s.receitasLivros = [{ id: 'x' }];
  s.checkins.push({ id: 'c9', data: HOJE, peso: 70, obs: 'texto pessoal', adesao: 8 });
  s.days[HOJE] = { ...(s.days[HOJE] || emptyDay(HOJE)), sintomas: ['colica'], atividades: [{ id: 'a', tipo: 'corrida', foto: 'data:...', minutos: 30 }] };
  s.days['2026-10-01'] = emptyDay('2026-10-01');
  const m = estadoMinimo(s, { hoje: HOJE });
  for (const k of ['fotosCorpo', 'ciclo', 'caneta', 'receitasLivros', 'chat', 'strava', 'lembretes']) assert.equal(m[k], undefined, k);
  assert.equal(m.profile.foto, undefined);
  assert.equal(m.assessments.length, 1);
  assert.equal(m.assessments[0].dobras, undefined); assert.equal(m.assessments[0].circ, undefined);
  assert.ok(m.assessments[0].gorduraPct > 0);
  assert.equal(m.days['2026-10-01'], undefined, 'só 14 dias');
  assert.equal(m.days[HOJE].sintomas, undefined);
  assert.equal(m.days[HOJE].atividades[0].foto, undefined);
  const c = m.checkins.find((x) => x.id === 'c9');
  assert.equal(c.obs, undefined); assert.equal(c.adesao, 8);
  // Mesmas metas no servidor (sem dobras) e no app.
  const day = emptyDay(HOJE);
  const t1 = targetsFor(s, currentEvaluation(s), day), t2 = targetsFor(m, currentEvaluation(m), day);
  assert.equal(Math.round(t1.kcal), Math.round(t2.kcal)); assert.equal(Math.round(t1.p), Math.round(t2.p));
  // Aplicar de novo não muda nada (o servidor também reduz).
  assert.deepEqual(estadoMinimo(m, { hoje: HOJE }), m);
  // Com a opção ligada, ciclo e caneta vão.
  s.prefs = { ...(s.prefs || {}), compartilharSaude: true };
  const m2 = estadoMinimo(s, { hoje: HOJE });
  assert.ok(m2.caneta && m2.ciclo); assert.deepEqual(m2.days[HOJE].sintomas, ['colica']);
});

test('mesclar o que veio do servidor não apaga o que só fica no celular', () => {
  const local = { profile: { nome: 'Ju', foto: 'F' }, fotosCorpo: [1], assessments: [{ data: '2026-11-01', dobras: { a: 1 } }], checkins: [{ id: 'c1', data: '2026-12-01' }],
    days: { [HOJE]: { sintomas: ['x'], agua: 500, atividades: [{ id: 'a', foto: 'P' }] }, '2026-01-01': { agua: 1 } }, prefs: { claudeProjeto: 'L' } };
  const remoto = { profile: { nome: 'Juliana' }, checkins: [{ id: 'c2', data: '2026-12-08', peso: 70 }], days: { [HOJE]: { agua: 900, atividades: [{ id: 'a' }] } }, prefs: { off: ['ceia'] }, plan: { ativo: true }, atualizadoEm: 'z' };
  const o = mesclarMinimo(local, remoto);
  assert.equal(o.profile.foto, 'F'); assert.equal(o.profile.nome, 'Juliana');
  assert.deepEqual(o.fotosCorpo, [1]); assert.equal(o.assessments[0].dobras.a, 1);
  assert.equal(o.checkins.length, 2);
  assert.equal(o.days[HOJE].agua, 900); assert.deepEqual(o.days[HOJE].sintomas, ['x']); assert.equal(o.days[HOJE].atividades[0].foto, 'P');
  assert.equal(o.days['2026-01-01'].agua, 1);
  assert.equal(o.prefs.claudeProjeto, 'L'); assert.deepEqual(o.prefs.off, ['ceia']);
});
