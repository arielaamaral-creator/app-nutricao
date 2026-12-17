// Acesso ao banco D1.
// conta = null → dona do servidor (tabelas originais estado/ops).
// conta = id   → pessoa convidada (tabelas estado_conta/ops_conta), gravada trancada com a
//                chave dela (servidor/src/cofre.js); sem chave, lê só o que é de antes do cofre.
import { trancar, destrancar } from './cofre.js';

export async function lerTudo(env, conta = null, chave = null) {
  const row = conta
    ? await env.DB.prepare('SELECT json, atualizado_em FROM estado_conta WHERE conta = ?').bind(conta).first()
    : await env.DB.prepare('SELECT json, atualizado_em FROM estado WHERE id = 1').first();
  const q = conta
    ? env.DB.prepare('SELECT id, criado_em, json FROM ops_conta WHERE conta = ? ORDER BY criado_em, id').bind(conta)
    : env.DB.prepare('SELECT id, criado_em, json FROM ops ORDER BY criado_em, id');
  const ops = [];
  for (const o of (await q.all()).results) ops.push({ id: o.id, criadoEm: o.criado_em, op: await destrancar(chave, o.json) });
  return { estado: row ? await destrancar(chave, row.json) : null, atualizadoEm: row?.atualizado_em || null, ops };
}

export async function enfileirar(env, op, conta = null, chave = null) {
  const id = Date.now().toString(36) + crypto.randomUUID().slice(0, 8);
  const agora = new Date().toISOString();
  const st = conta
    ? env.DB.prepare('INSERT INTO ops_conta (id, conta, criado_em, json) VALUES (?, ?, ?, ?)').bind(id, conta, agora, await trancar(chave, op))
    : env.DB.prepare('INSERT INTO ops (id, criado_em, json) VALUES (?, ?, ?)').bind(id, agora, JSON.stringify(op));
  await st.run();
  return id;
}

/** Grava o estado mandado pelo app e tira da fila as mudanças que ele já aplicou. */
export async function gravar(env, conta, estado, atualizadoEm, aplicadas, chave = null) {
  const atual = conta
    ? await env.DB.prepare('SELECT atualizado_em FROM estado_conta WHERE conta = ?').bind(conta).first()
    : await env.DB.prepare('SELECT atualizado_em FROM estado WHERE id = 1').first();
  if (atual && atual.atualizado_em > atualizadoEm) return false;
  const json = conta ? await trancar(chave, estado) : JSON.stringify(estado);
  const stmts = [conta
    ? env.DB.prepare('INSERT INTO estado_conta (conta, json, atualizado_em) VALUES (?, ?, ?) ON CONFLICT(conta) DO UPDATE SET json = excluded.json, atualizado_em = excluded.atualizado_em').bind(conta, json, atualizadoEm)
    : env.DB.prepare('INSERT INTO estado (id, json, atualizado_em) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json, atualizado_em = excluded.atualizado_em').bind(json, atualizadoEm)];
  for (const id of (aplicadas || []).slice(0, 200)) {
    stmts.push(conta
      ? env.DB.prepare('DELETE FROM ops_conta WHERE id = ? AND conta = ?').bind(String(id), conta)
      : env.DB.prepare('DELETE FROM ops WHERE id = ?').bind(String(id)));
  }
  await env.DB.batch(stmts);
  return true;
}
