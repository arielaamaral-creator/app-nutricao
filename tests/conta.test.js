import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../servidor/src/worker.js';
import { limparNuvem } from '../servidor/src/nuvem.js';
import * as C from '../js/conta.js';

function fakeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../servidor/schema.sql', import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  return { db, prepare: (sql) => stmt(sql), batch: async (list) => { for (const s of list) await s.run(); return []; } };
}

const URL_SRV = 'https://nutri.exemplo.workers.dev';
const emails = [];
const env = { DB: fakeD1(), SYNC_SENHA: 'x', ENVIAR_EMAIL: async (para, assunto, html) => { emails.push({ para, html }); } };
// O app chama fetch; aqui o fetch vai direto para o worker.
globalThis.fetch = async (u, o = {}) => worker.fetch(new Request(u, o), env);
const V = 1000; // poucas voltas para o teste ser rápido
const linkDoEmail = () => C.lerLinkRedefinir(emails.at(-1).html.match(/href="([^"]+)"/)[1]);

test('código de recuperação: 20 letras sem as que confundem', () => {
  const c = C.novoCodigo();
  assert.match(c, /^[A-HJ-NP-Z2-9]{5}(-[A-HJ-NP-Z2-9]{5}){3}$/);
  assert.ok(C.codigoValido(c.toLowerCase().replace(/-/g, ' ')));
});

test('dados trancados: só abrem com a chave certa e voltam iguais', async () => {
  const chave = C.novaChaveDados();
  const estado = { profile: { nome: 'Ana' }, days: { '2026-12-16': { agua: 1500 } }, foto: 'x'.repeat(5000) };
  const t = await C.trancarDados(chave, estado);
  assert.ok(!t.includes('Ana'));
  assert.deepEqual(await C.abrirDados(chave, t), estado);
  await assert.rejects(C.abrirDados(C.novaChaveDados(), t), /Não consegui abrir/);
});

test('conta: criar, enviar cópia, entrar no celular novo, trocar senha', async () => {
  const { conta, codigo } = await C.criarConta('Ana@Exemplo.com ', 'senha-boa-123', URL_SRV, V);
  assert.equal(conta.email, 'ana@exemplo.com');
  assert.ok(C.codigoValido(codigo));
  // O servidor não guarda nada legível.
  const row = env.DB.db.prepare('SELECT * FROM nuvem_contas').get();
  assert.ok(!JSON.stringify(row).includes('senha-boa-123'));

  const estado = { profile: { nome: 'Ana' }, days: { '2026-12-16': { agua: 2000 } }, chat: { messages: [1] }, atualizadoEm: '2026-12-16T12:00:00Z' };
  await C.enviarCopia(conta, estado);
  const guardado = env.DB.db.prepare('SELECT dados FROM nuvem_partes').all().map((p) => p.dados).join('');
  assert.ok(!guardado.includes('Ana') && !guardado.includes('agua'));

  await assert.rejects(C.criarConta('ana@exemplo.com', 'outra-senha', URL_SRV, V), /Já existe/);
  await assert.rejects(C.entrarConta('ana@exemplo.com', 'errada!!', URL_SRV, V), /não conferem/);

  const novo = await C.entrarConta('ana@exemplo.com', 'senha-boa-123', URL_SRV, V);
  assert.equal(novo.temBackup, '2026-12-16T12:00:00Z');
  const back = await C.baixarCopia(novo.conta);
  assert.equal(back.estado.profile.nome, 'Ana');
  assert.equal(back.estado.chat, undefined, 'a conversa do chat pago não vai');

  await C.trocarSenha(novo.conta, 'senha-boa-123', 'senha-nova-456', V);
  await assert.rejects(C.entrarConta('ana@exemplo.com', 'senha-boa-123', URL_SRV, V), /não conferem/);
  const depois = await C.entrarConta('ana@exemplo.com', 'senha-nova-456', URL_SRV, V);
  assert.equal((await C.baixarCopia(depois.conta)).estado.days['2026-12-16'].agua, 2000);

  // Esqueci a senha + código de recuperação: a cópia continua.
  await C.pedirLink('ana@exemplo.com', URL_SRV);
  assert.equal(emails.length, 1);
  const link = linkDoEmail();
  assert.equal(link.email, 'ana@exemplo.com');
  const conf = await C.conferirLink(link);
  assert.ok(conf.temBackup);
  await assert.rejects(C.redefinirSenha(link, 'senha-3-789', { codigo: C.novoCodigo(), chaveCodigo: conf.chaveCodigo }, V), /não confere/);
  const r = await C.redefinirSenha(link, 'senha-3-789', { codigo, chaveCodigo: conf.chaveCodigo }, V);
  assert.ok(r.manteve); assert.equal(r.codigo, null);
  assert.equal((await C.baixarCopia(r.conta)).estado.profile.nome, 'Ana');
  // O link só vale uma vez e a sessão antiga caiu.
  await assert.rejects(C.conferirLink(link), /venceu/);
  await assert.rejects(C.baixarCopia(depois.conta), /Entre de novo/);

  // Sem código e sem dados no aparelho: chave nova, cópia antiga sai, código novo.
  await C.pedirLink('ana@exemplo.com', URL_SRV);
  const link2 = linkDoEmail();
  const r2 = await C.redefinirSenha(link2, 'senha-4-000', {}, V);
  assert.ok(!r2.manteve); assert.ok(C.codigoValido(r2.codigo));
  assert.equal(await C.baixarCopia(r2.conta), null);

  // Pedir link para e-mail sem conta não revela nada.
  await C.pedirLink('ninguem@exemplo.com', URL_SRV);
  assert.equal(emails.length, 2);

  // Apagar a conta.
  await assert.rejects(C.apagarConta(r2.conta, 'errada!!', V), /não confere/);
  await C.apagarConta(r2.conta, 'senha-4-000', V);
  await assert.rejects(C.entrarConta('ana@exemplo.com', 'senha-4-000', URL_SRV, V), /não conferem/);
});

test('cópia grande vai em partes e senha errada demais bloqueia', async () => {
  const { conta } = await C.criarConta('bia@exemplo.com', 'senha-boa-123', URL_SRV, V);
  // Fotos já comprimidas não encolhem: simula com bytes aleatórios.
  const ruido = C.b64(crypto.getRandomValues(new Uint8Array(60000)));
  const estado = { profile: { nome: 'Bia' }, fotos: Array.from({ length: 40 }, () => ruido) };
  const { tamanho } = await C.enviarCopia(conta, estado);
  assert.ok(tamanho > 1_500_000);
  const partes = env.DB.db.prepare('SELECT COUNT(*) AS n FROM nuvem_partes p JOIN nuvem_contas c ON c.id = p.conta WHERE c.email = ?').get('bia@exemplo.com').n;
  assert.ok(partes >= 2);
  assert.equal((await C.baixarCopia(conta)).estado.fotos.length, 40);

  for (let i = 0; i < 8; i++) await assert.rejects(C.entrarConta('bia@exemplo.com', `errada-${i}`, URL_SRV, V));
  await assert.rejects(C.entrarConta('bia@exemplo.com', 'senha-boa-123', URL_SRV, V), /Muitas tentativas/);
});

test('contas paradas há mais de um ano somem', async () => {
  await C.criarConta('velha@exemplo.com', 'senha-boa-123', URL_SRV, V);
  env.DB.db.prepare("UPDATE nuvem_contas SET visto_em = '2024-01-01T00:00:00Z' WHERE email = 'velha@exemplo.com'").run();
  assert.equal(await limparNuvem(env), 1);
  assert.equal(env.DB.db.prepare("SELECT COUNT(*) AS n FROM nuvem_contas WHERE email = 'velha@exemplo.com'").get().n, 0);
});

test('celular novo, só com o dia de hoje vazio, não conta como "tem dados"', () => {
  assert.equal(C.temDadosLocais({ profile: { nome: '' }, days: { '2026-12-16': { date: '2026-12-16', tipo: 'normal', meals: {}, extras: [], planChoice: {} } } }), false);
  assert.equal(C.temDadosLocais({ profile: { nome: '' }, days: { '2026-12-16': { agua: 300 } } }), true);
});
