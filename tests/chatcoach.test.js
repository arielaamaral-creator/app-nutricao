import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toProposal, applyProposal, buildContext, TOOLS } from '../js/chatcoach.js';
import { planDay } from '../js/menu.js';

const base = () => ({ profile: { objetivo: 'manter' }, excluded: ['tilapia'], prefs: {}, plan: { ativo: false } });
const targets = { kcal: 2000, p: 120, c: 220, f: 65 };

test('ferramentas são estritas e com schema fechado', () => {
  for (const t of TOOLS) {
    assert.equal(t.strict, true);
    assert.equal(t.input_schema.additionalProperties, false);
    assert.deepEqual([...t.input_schema.required].sort(), Object.keys(t.input_schema.properties).sort());
  }
});

test('excluir e incluir alimentos', () => {
  const s = base();
  const p = toProposal('excluir_alimentos', { ids: ['ovo', 'naoExiste', 'tilapia'], motivo: 'enjoou' }, s);
  assert.deepEqual(p.ids, ['ovo']);
  applyProposal(s, p);
  assert.ok(s.excluded.includes('ovo'));
  const back = toProposal('incluir_alimentos', { ids: ['ovo', 'arroz'] }, s);
  assert.deepEqual(back.ids, ['ovo']);
  applyProposal(s, back);
  assert.ok(!s.excluded.includes('ovo'));
  assert.ok(toProposal('excluir_alimentos', { ids: ['xyz'], motivo: '' }, s).erro);
});

test('desligar refeição redistribui as calorias', () => {
  const s = base();
  const p = toProposal('ajustar_refeicoes', { desligar: ['lancheManha'], ligar: [] }, s);
  applyProposal(s, p);
  const day = { date: '2026-12-15', meals: {}, extras: [] };
  const plan = planDay(targets, day, [], s.prefs);
  assert.equal(plan.meals.length, 4);
  assert.ok(!plan.meals.some((m) => m.meal.id === 'lancheManha'));
  const full = planDay(targets, day, []);
  assert.ok(Math.abs(plan.projected.kcal - full.projected.kcal) < full.projected.kcal * 0.1);
  assert.ok(toProposal('ajustar_refeicoes', { desligar: ['cafe', 'almoco', 'lancheTarde', 'jantar'], ligar: [] }, s).erro);
});

test('fixar alimento num componente', () => {
  const s = base();
  assert.ok(toProposal('fixar_alimento', { refeicao: 'almoco', componente: 'fruta', alimento: 'banana' }, s).erro);
  const p = toProposal('fixar_alimento', { refeicao: 'cafe', componente: 'prot', alimento: 'iogurte' }, s);
  applyProposal(s, p);
  for (const date of ['2026-12-15', '2026-12-16', '2026-12-17']) {
    const plan = planDay(targets, { date, meals: {}, extras: [] }, [], s.prefs);
    const cafe = plan.meals.find((m) => m.meal.id === 'cafe');
    assert.ok(cafe.plan.items.some((it) => it.food.id === 'iogurte'));
  }
  applyProposal(s, toProposal('fixar_alimento', { refeicao: 'cafe', componente: 'prot', alimento: '' }, s));
  assert.deepEqual(s.prefs.fixos, {});
});

test('ajustar metas respeita a faixa segura', () => {
  const s = base();
  const p = toProposal('ajustar_metas', { objetivo: 'perder', proteina_g_kg: 3.5 }, s);
  assert.equal(p.proteinaGkg, 2.4);
  applyProposal(s, p);
  assert.equal(s.profile.objetivo, 'perder');
  assert.ok(toProposal('ajustar_metas', { objetivo: 'igual', proteina_g_kg: 0 }, s).erro);
});

test('contexto traz refeições, exclusões e alimentos', () => {
  const s = { ...base(), nutriNotas: [{ data: '2026-12-14', texto: 'Trabalha à noite' }] };
  const ctx = buildContext({ state: s, ev: null, targets, recentDays: ['2026-12-14 · Almoço feita'], today: '2026-12-15' });
  assert.match(ctx, /cafe: Café da manhã/);
  assert.match(ctx, /Fora do cardápio: tilapia/);
  assert.match(ctx, /Trabalha à noite/);
  assert.match(ctx, /arroz=Arroz branco cozido/);
});

test('ponte com o app do Claude: prompt e código colado', async () => {
  const { bridgePrompt, parseBridge } = await import('../js/chatcoach.js');
  const pr = bridgePrompt('CTX');
  assert.match(pr, /```ajuste/);
  assert.match(pr, /<dados_do_app>\nCTX/);
  const s = base();
  const pasted = 'Claro!\n```ajuste\n{"mudancas":[{"ferramenta":"excluir_alimentos","dados":{"ids":["ovo"],"motivo":"enjoou"}},{"ferramenta":"anotar","dados":{"texto":"Treina às 18h"}},{"ferramenta":"voar","dados":{}}]}\n```';
  const r = parseBridge(pasted, s);
  assert.equal(r.propostas.length, 1);
  assert.deepEqual(r.notas, ['Treina às 18h']);
  assert.equal(r.erros.length, 1);
  assert.ok(parseBridge('sem código', s).erros.length);
});
