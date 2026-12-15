// Acesso ao banco D1.
export async function lerTudo(env) {
  const row = await env.DB.prepare('SELECT json, atualizado_em FROM estado WHERE id = 1').first();
  const ops = (await env.DB.prepare('SELECT id, criado_em, json FROM ops ORDER BY criado_em, id').all()).results
    .map((o) => ({ id: o.id, criadoEm: o.criado_em, op: JSON.parse(o.json) }));
  return { estado: row ? JSON.parse(row.json) : null, atualizadoEm: row?.atualizado_em || null, ops };
}

export async function enfileirar(env, op) {
  const id = Date.now().toString(36) + crypto.randomUUID().slice(0, 8);
  await env.DB.prepare('INSERT INTO ops (id, criado_em, json) VALUES (?, ?, ?)').bind(id, new Date().toISOString(), JSON.stringify(op)).run();
  return id;
}
