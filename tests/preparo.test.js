import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOOD_BY_ID } from '../js/foods.js';
import { planoPreparo, diasDoPreparo } from '../js/preparo.js';

const it = (id, g) => ({ food: FOOD_BY_ID[id], g });
const dia = (date) => ({ date, meals: [
  { id: 'cafe', nome: 'Café', kind: 'cafe', items: [it('paoFrances', 50), it('ovo', 100)] },
  { id: 'almoco', nome: 'Almoço', kind: 'principal', items: [it('frango', 120), it('arroz', 150), it('feijaoCarioca', 100), it('salada', 100)] },
  { id: 'jantar', nome: 'Jantar', kind: 'principal', items: [it('tilapia', 150), it('batataDoce', 150), it('legumes', 100)] },
] });

test('preparo da semana soma o que cozinhar, separa geladeira e freezer e deixa peixe para a hora', () => {
  const dias = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26'].map(dia);
  const P = planoPreparo(dias);
  const arroz = P.tarefas.find((t) => t.id === 'arroz');
  assert.equal(arroz.porcoes, 7);
  assert.match(arroz.quanto, /^420 g cru/);
  assert.ok(P.tarefas.find((t) => t.id === 'ovo'), 'ovo cozido do café entra no lote');
  assert.ok(!P.tarefas.find((t) => t.id === 'paoFrances'));
  assert.ok(!P.tarefas.find((t) => t.id === 'tilapia') && P.frescos.length === 1);
  assert.equal(P.tarefas[0].id.startsWith('feijao'), true, 'feijão primeiro (demora mais)');
  assert.deepEqual(P.marmitas, { total: 14, geladeira: 6, freezer: 8 });
  assert.ok(P.vespera.some((v) => /feijão de molho/.test(v)) && P.vespera.some((v) => /salmoura/.test(v)) && P.tempo.total >= 60, 'feijão de molho e salmoura do frango na véspera');
  const rec = { id: 'r_x', nome: 'Almôndegas', receita: true, livro: 'L', pagina: 3, unidade: { g: 100 } };
  const comReceita = planoPreparo([{ date: '2026-12-20', meals: [{ id: 'almoco', nome: 'Almoço', kind: 'principal', items: [{ food: rec, g: 150 }, it('macarrao', 100)] }] }]);
  assert.equal(comReceita.receitas[0].porcoes, 1.5);
  assert.equal(comReceita.marmitas.total, 1);
});

test('dias do preparo: do próximo dia escolhido até a véspera do seguinte', () => {
  const um = diasDoPreparo({ dias: [0] }, '2026-12-16'); // quarta
  assert.equal(um.inicio, '2026-12-20');
  assert.equal(um.dias.length, 7);
  const dois = diasDoPreparo({ dias: [0, 3] }, '2026-12-16');
  assert.equal(dois.inicio, '2026-12-16');
  assert.equal(dois.dias.length, 4);
});

test('preparo só com as refeições escolhidas', () => {
  const d = { date: '2026-12-20', meals: [
    { id: 'cafe', nome: 'Café', kind: 'cafe', items: [it('cuscuz', 100), it('ovo', 100)] },
    { id: 'almoco', nome: 'Almoço', kind: 'principal', items: [it('frango', 120), it('arroz', 150)] },
    { id: 'jantar', nome: 'Jantar', kind: 'principal', items: [it('patinho', 120), it('batata', 150)] },
  ] };
  const P = planoPreparo([d], { incluir: ['almoco'] });
  assert.deepEqual(P.tarefas.map((t) => t.id).sort(), ['arroz', 'frango']);
  assert.equal(P.marmitas.total, 1);
});

test('tapioca e crepe ficam encaminhados para montar na hora; almôndega vai pronta', async () => {
  const { modoReceita } = await import('../js/preparo.js');
  const tap = modoReceita({ nome: 'Tapioca com frango e tomate', ingr: 'goma de tapioca frango desfiado tomate picado cebola' });
  assert.equal(tap.modo, 'montar');
  assert.ok(tap.adiantar.some((x) => /frango/.test(x)) && tap.naHora.some((x) => /tomate/.test(x)));
  assert.equal(modoReceita({ nome: 'Almôndegas ao sugo', ingr: 'carne moida ovo' }).modo, 'pronto');
});


test('todo preparo do lote tem passo a passo', async () => {
  const { passosDe } = await import('../js/preparo.js');
  const src = (await import('node:fs')).readFileSync(new URL('../js/preparo.js', import.meta.url), 'utf8');
  const bloco = src.slice(src.indexOf('const TAREFAS = {'), src.indexOf('};', src.indexOf('const TAREFAS = {')));
  const ids = [...bloco.matchAll(/^\s{2}(\w+): \{ acao:/gm)].map((m) => m[1]);
  assert.ok(ids.length > 15);
  for (const id of ids) assert.ok(passosDe(id).length >= 3, id);
});
