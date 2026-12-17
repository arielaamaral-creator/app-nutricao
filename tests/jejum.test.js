import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoJejum, relogio, duracao, encerrar, resumoJejum, faseDoJejum, icsDoJejum, cuidadosJejum, avisarSeBateu } from '../js/jejum.js';

const H = 3600e3;
const t0 = Date.parse('2026-12-16T20:00:00Z');

test('contador calcula decorrido, restante e meta', () => {
  const e = estadoJejum({ inicio: new Date(t0).toISOString(), metaH: 16 }, t0 + 5 * H + 7 * 60e3 + 9e3);
  assert.equal(relogio(e.decorrido), '5:07:09');
  assert.equal(relogio(e.restante), '10:52:51');
  assert.equal(e.batida, false);
  assert.equal(e.fim, t0 + 16 * H);
  assert.equal(estadoJejum({ inicio: null }), null);
});

test('meta batida e registro no histórico', () => {
  const j = { inicio: new Date(t0).toISOString(), metaH: 14 };
  const e = estadoJejum(j, t0 + 15 * H);
  assert.equal(e.batida, true);
  assert.equal(e.pct, 100);
  const r = encerrar(j, t0 + 15 * H);
  assert.equal(r.horas, 15);
  assert.equal(r.batida, true);
});

test('durações em texto', () => {
  assert.equal(duracao(16 * H + 5 * 60e3), '16 h 05 min');
  assert.equal(duracao(16 * H), '16 h');
  assert.equal(duracao(40 * 60e3), '40 min');
  assert.equal(relogio(30 * H), '30:00:00');
});

test('fases por hora', () => {
  assert.equal(faseDoJejum(1).nome, 'Digestão');
  assert.equal(faseDoJejum(13).de, 12);
  assert.equal(faseDoJejum(19).de, 18);
});

test('resumo: semana, média e sequência', () => {
  const agora = t0 + 3 * 24 * H;
  const h = [
    { inicio: '2026-12-01T20:00:00Z', fim: '2026-12-02T12:00:00Z', horas: 16, batida: true },
    { inicio: '2026-12-16T20:00:00Z', fim: '2026-12-17T10:00:00Z', horas: 14, batida: false },
    { inicio: '2026-12-17T20:00:00Z', fim: '2026-12-18T12:00:00Z', horas: 16, batida: true },
    { inicio: '2026-12-18T20:00:00Z', fim: '2026-12-19T12:00:00Z', horas: 16, batida: true },
  ];
  const r = resumoJejum(h, agora);
  assert.equal(r.semana, 3);
  assert.equal(r.seq, 2);
  assert.equal(Math.round(r.media * 10) / 10, 15.3);
});

test('calendário com alarme na hora do fim', () => {
  const e = estadoJejum({ inicio: new Date(t0).toISOString(), metaH: 16 }, t0);
  const txt = icsDoJejum(e, t0);
  assert.match(txt, /DTSTART:20261217T120000Z/);
  assert.match(txt, /BEGIN:VALARM[\s\S]*TRIGGER:PT0M/);
});

test('cuidados: caneta, ganho de massa e menores de idade', () => {
  assert.equal(cuidadosJejum({}).length, 0);
  assert.equal(cuidadosJejum({ caneta: true, objetivo: 'ganhar massa', idade: 16 }).length, 3);
});

test('aviso com o app aberto sai uma vez só por jejum', async () => {
  const mem = new Map();
  const store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const j = { inicio: new Date(t0).toISOString(), metaH: 12 };
  assert.equal(await avisarSeBateu(j, store, t0 + 2 * H), false);
  assert.equal(await avisarSeBateu(j, store, t0 + 13 * H), true);
  assert.equal(await avisarSeBateu(j, store, t0 + 14 * H), false);
});

test('jejum já feito: registra com início e fim, sem ligar o contador', async () => {
  const { jejumFeito } = await import('../js/jejum.js');
  const agora = t0 + 30 * H;
  const r = jejumFeito(t0, t0 + 16.5 * H, 16, [], agora);
  assert.equal(r.reg.horas, 16.5);
  assert.equal(r.reg.batida, true);
  assert.equal(r.reg.manual, true);
  assert.equal(jejumFeito(t0, t0 + 12 * H, 16, [], agora).reg.batida, false);
  assert.match(jejumFeito(t0 + 2 * H, t0, 16, [], agora).erro, /depois do começo/);
  assert.match(jejumFeito(t0, agora + 2 * H, 16, [], agora).erro, /ainda não chegou/);
  assert.match(jejumFeito(t0, t0 + 80 * H, 16, [], t0 + 90 * H).erro, /72 horas/);
  assert.match(jejumFeito(t0 + 10 * H, t0 + 20 * H, 16, [r.reg], agora).erro, /nesse horário/);
  assert.ok(jejumFeito(t0 + 17 * H, t0 + 29 * H, 12, [r.reg], agora).reg);
});
