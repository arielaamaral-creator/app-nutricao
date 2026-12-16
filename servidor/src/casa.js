// "Minha casa": pessoas que moram juntas dividem o cardápio (os mesmos pratos), e cada uma come a porção do
// próprio objetivo. O servidor guarda só o necessário para isso:
//   - casa: nome e o cardápio dos próximos dias (quais pratos em cada refeição);
//   - cada pessoa: nome, o que não come (para o prato servir a todos) e as porções dela nas refeições da casa
//     (para quem cozinha somar). Peso, medidas, ciclo, metas e registros NÃO vêm para cá.
// Entrar: o link da casa leva o código e a chave. Cada pessoa recebe uma senha própria (guardada só como hash).
const MAX_MEMBROS = 8;
const DIAS_SEM_USO = 90;
const PEDIDOS_POR_CASA = 3000;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type',
};
const json = (data, status = 200) => Response.json(data, { status, headers: CORS });
async function sha256(t) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(t || '').trim()));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function aleatorio(bytes) {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const hojeUtc = () => new Date().toISOString().slice(0, 10);
const somaDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
async function contar(env, chave, max) {
  const dia = hojeUtc();
  const row = await env.DB.prepare(`INSERT INTO limites (chave, dia, n) VALUES (?, ?, 1)
    ON CONFLICT(chave) DO UPDATE SET n = CASE WHEN dia = excluded.dia THEN n + 1 ELSE 1 END, dia = excluded.dia
    RETURNING n`).bind(chave, dia).first();
  return (row?.n || 1) <= max;
}
const senhaDe = (req) => (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
const nomeOk = (s, padrao) => String(s || '').trim().slice(0, 30) || padrao;
const parse = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };

// Limpa e limita o que chega do app (nada além de ids de alimentos e gramas).
const ID = /^[A-Za-z0-9_:.-]{1,80}$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
function limparNaoCome(l) { return (Array.isArray(l) ? l : []).filter((x) => typeof x === 'string' && ID.test(x)).slice(0, 300); }
function limparPorcoes(p) {
  const out = {};
  const hoje = hojeUtc();
  for (const [d, refs] of Object.entries(p || {}).slice(0, 16)) {
    if (!DATA.test(d) || d < somaDias(hoje, -1)) continue;
    out[d] = {};
    for (const [m, itens] of Object.entries(refs || {}).slice(0, 8)) {
      if (!ID.test(m) || !Array.isArray(itens)) continue;
      out[d][m] = itens.slice(0, 15).filter((x) => Array.isArray(x) && ID.test(x[0]) && Number(x[1]) > 0).map((x) => [x[0], Math.min(3000, Math.round(Number(x[1])))]);
    }
  }
  return out;
}
// Receita usada num prato da casa: vai junto o mínimo para o app de quem não tem essa receita montar a porção.
function limparReceita(r) {
  if (!r || typeof r !== 'object' || !ID.test(r.id || '')) return null;
  const n = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
  return {
    id: r.id, nome: String(r.nome || '').slice(0, 120), kcal: n(r.kcal), p: n(r.p), c: n(r.c), f: n(r.f),
    unidade: { nome: String(r.unidade?.nome || 'porção').slice(0, 30), g: n(r.unidade?.g) || 100 },
    ingr: String(r.ingr || '').slice(0, 1500), categoria: String(r.categoria || '').slice(0, 30),
    ...(r.livro ? { livro: String(r.livro).slice(0, 80) } : {}), ...(r.pagina ? { pagina: n(r.pagina) } : {}),
  };
}
function limparPrato(p) {
  if (!p || typeof p !== 'object') return null;
  const slots = {};
  for (const [k, v] of Object.entries(p.slots || {}).slice(0, 10)) if (ID.test(k) && typeof v === 'string' && ID.test(v)) slots[k] = v;
  const receita = typeof p.receita === 'string' && ID.test(p.receita) ? p.receita : null;
  return { slots, receita, ...(receita && p.rx ? { rx: limparReceita(p.rx) } : {}), ...(p.trocado ? { trocado: nomeOk(p.trocado, 'Alguém') } : {}) };
}
function limparDia(d) {
  const out = {};
  for (const [m, p] of Object.entries(d || {}).slice(0, 8)) { const x = ID.test(m) && limparPrato(p); if (x) out[m] = x; }
  return out;
}

async function membroDe(req, env) {
  const t = senhaDe(req);
  if (!t) return null;
  return env.DB.prepare('SELECT id, casa, nome FROM casa_membros WHERE token_hash = ?').bind(await sha256(t)).first();
}

async function dadosDaCasa(env, casaId, eu) {
  const casa = await env.DB.prepare('SELECT id, nome, cardapio FROM casas WHERE id = ?').bind(casaId).first();
  if (!casa) return null;
  const membros = (await env.DB.prepare('SELECT id, nome, nao_come, porcoes, atualizado_em FROM casa_membros WHERE casa = ? ORDER BY criado_em').bind(casaId).all()).results;
  return {
    casa: { id: casa.id, nome: casa.nome }, eu,
    cardapio: parse(casa.cardapio, {}),
    membros: membros.map((m) => ({ id: m.id, nome: m.nome, naoCome: parse(m.nao_come, []), porcoes: parse(m.porcoes, {}), atualizadoEm: m.atualizado_em })),
  };
}

async function novoMembro(env, casaId, nome) {
  const id = crypto.randomUUID();
  const token = aleatorio(24);
  const agora = new Date().toISOString();
  await env.DB.prepare('INSERT INTO casa_membros (id, casa, nome, token_hash, nao_come, porcoes, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, casaId, nome, await sha256(token), '[]', '{}', agora, agora).run();
  return { id, token };
}

// Grava o cardápio sem perder o que outra pessoa gravou ao mesmo tempo: lê, junta e grava.
async function mexerNoCardapio(env, casaId, fn) {
  const row = await env.DB.prepare('SELECT cardapio FROM casas WHERE id = ?').bind(casaId).first();
  const cardapio = parse(row?.cardapio, {});
  fn(cardapio);
  // Só guarda de ontem até 15 dias à frente.
  const hoje = hojeUtc();
  for (const d of Object.keys(cardapio)) if (d < somaDias(hoje, -1) || d > somaDias(hoje, 15)) delete cardapio[d];
  await env.DB.prepare('UPDATE casas SET cardapio = ?, visto_em = ? WHERE id = ?').bind(JSON.stringify(cardapio), new Date().toISOString(), casaId).run();
}

export async function apagarCasa(env, casaId) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM casa_membros WHERE casa = ?').bind(casaId),
    env.DB.prepare('DELETE FROM casas WHERE id = ?').bind(casaId),
  ]);
}

/** Casas sem ninguém abrindo há 90 dias somem sozinhas (cron diário). */
export async function limparCasas(env, agora = Date.now()) {
  const limite = new Date(agora - DIAS_SEM_USO * 864e5).toISOString();
  const velhas = (await env.DB.prepare('SELECT id FROM casas WHERE COALESCE(visto_em, criada_em) < ?').bind(limite).all().catch(() => ({ results: [] }))).results;
  for (const c of velhas) await apagarCasa(env, c.id);
  return velhas.length;
}

/**
 * /api/casa
 *  POST {acao:'criar', nome, eu}          → { casa, chave, membro, token, ...dados }
 *  POST {acao:'entrar', casa, chave, eu}  → { membro, token, ...dados }
 *  GET                                    → dados da casa (Bearer token do membro)
 *  PUT  {nome?, naoCome?, porcoes?}       → atualiza a própria pessoa
 *  POST {acao:'cardapio', dias}           → grava os dias que ainda não têm cardápio (quem chegar primeiro)
 *  POST {acao:'trocar', date, refeicao, prato} → muda o prato da casa numa refeição (prato null volta ao automático)
 *  DELETE                                 → sai da casa (a última pessoa a sair apaga a casa)
 */
export async function casa(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  let body = {};
  if (req.method === 'POST' || req.method === 'PUT') {
    try { body = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }
  }
  const ip = req.headers.get('cf-connecting-ip') || 'sem-ip';

  if (req.method === 'POST' && body.acao === 'criar') {
    if (!(await contar(env, `casa-ip:${await sha256(ip)}`, 10))) return json({ erro: 'Muitas casas criadas hoje. Tente amanhã.' }, 429);
    const id = aleatorio(9);
    const chave = aleatorio(12);
    const agora = new Date().toISOString();
    await env.DB.prepare('INSERT INTO casas (id, nome, chave_hash, cardapio, criada_em, visto_em) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, nomeOk(body.nome, 'Nossa casa'), await sha256(chave), '{}', agora, agora).run();
    const m = await novoMembro(env, id, nomeOk(body.eu, 'Eu'));
    return json({ chave, membro: m.id, token: m.token, ...(await dadosDaCasa(env, id, m.id)) });
  }
  if (req.method === 'POST' && body.acao === 'entrar') {
    if (!(await contar(env, `casa-ip:${await sha256(ip)}`, 20))) return json({ erro: 'Muitas tentativas hoje. Tente amanhã.' }, 429);
    const c = await env.DB.prepare('SELECT id, chave_hash FROM casas WHERE id = ?').bind(String(body.casa || '')).first();
    if (!c || c.chave_hash !== (await sha256(body.chave))) return json({ erro: 'Esse link de casa não vale mais. Peça um link novo para quem criou.' }, 404);
    const n = (await env.DB.prepare('SELECT COUNT(*) AS n FROM casa_membros WHERE casa = ?').bind(c.id).first())?.n || 0;
    if (n >= MAX_MEMBROS) return json({ erro: `A casa já tem ${MAX_MEMBROS} pessoas.` }, 403);
    const m = await novoMembro(env, c.id, nomeOk(body.eu, 'Pessoa'));
    return json({ membro: m.id, token: m.token, ...(await dadosDaCasa(env, c.id, m.id)) });
  }

  const eu = await membroDe(req, env);
  if (!eu) return json({ erro: 'Você não está mais nesta casa.' }, 401);
  if (!(await contar(env, `casa:${eu.casa}`, PEDIDOS_POR_CASA))) return json({ erro: 'limite do dia' }, 429);
  const agora = new Date().toISOString();

  if (req.method === 'GET') {
    await env.DB.prepare('UPDATE casas SET visto_em = ? WHERE id = ?').bind(agora, eu.casa).run();
    return json(await dadosDaCasa(env, eu.casa, eu.id));
  }
  if (req.method === 'PUT') {
    const sets = [], vals = [];
    if (body.nome !== undefined) { sets.push('nome = ?'); vals.push(nomeOk(body.nome, eu.nome)); }
    let mudouNaoCome = false;
    if (body.naoCome !== undefined) {
      const novo = limparNaoCome(body.naoCome);
      const antes = (await env.DB.prepare('SELECT nao_come FROM casa_membros WHERE id = ?').bind(eu.id).first())?.nao_come;
      mudouNaoCome = JSON.stringify([...parse(antes, [])].sort()) !== JSON.stringify([...novo].sort());
      sets.push('nao_come = ?'); vals.push(JSON.stringify(novo));
    }
    if (body.porcoes !== undefined) { sets.push('porcoes = ?'); vals.push(JSON.stringify(limparPorcoes(body.porcoes))); }
    sets.push('atualizado_em = ?'); vals.push(agora);
    await env.DB.prepare(`UPDATE casa_membros SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, eu.id).run();
    // Alguém passou a não comer algo: os dias de amanhã em diante são montados de novo (menos o que foi escolhido à mão).
    if (mudouNaoCome) {
      const amanha = somaDias(hojeUtc(), 1);
      await mexerNoCardapio(env, eu.casa, (c) => {
        for (const d of Object.keys(c)) {
          if (d < amanha) continue;
          for (const m of Object.keys(c[d])) if (!c[d][m].trocado) delete c[d][m];
          if (!Object.keys(c[d]).length) delete c[d];
        }
      });
    }
    return json(await dadosDaCasa(env, eu.casa, eu.id));
  }
  if (req.method === 'POST' && body.acao === 'cardapio') {
    await mexerNoCardapio(env, eu.casa, (c) => {
      for (const [d, dia] of Object.entries(body.dias || {}).slice(0, 16)) {
        if (!DATA.test(d)) continue;
        const limpo = limparDia(dia);
        c[d] ||= {};
        for (const [m, p] of Object.entries(limpo)) if (!c[d][m]) c[d][m] = p;
      }
    });
    return json(await dadosDaCasa(env, eu.casa, eu.id));
  }
  if (req.method === 'POST' && body.acao === 'trocar') {
    if (!DATA.test(body.date || '') || !ID.test(body.refeicao || '')) return json({ erro: 'faltou dia ou refeição' }, 400);
    const prato = body.prato ? limparPrato({ ...body.prato, trocado: eu.nome }) : null;
    await mexerNoCardapio(env, eu.casa, (c) => {
      c[body.date] ||= {};
      if (prato) c[body.date][body.refeicao] = prato; else delete c[body.date][body.refeicao];
    });
    return json(await dadosDaCasa(env, eu.casa, eu.id));
  }
  if (req.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM casa_membros WHERE id = ?').bind(eu.id).run();
    const n = (await env.DB.prepare('SELECT COUNT(*) AS n FROM casa_membros WHERE casa = ?').bind(eu.casa).first())?.n || 0;
    if (!n) await apagarCasa(env, eu.casa);
    return json({ ok: true });
  }
  return json({ erro: 'método' }, 405);
}
