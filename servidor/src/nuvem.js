// Conta com e-mail e senha para guardar uma cópia dos dados na nuvem e recuperar no celular novo.
//
// Privacidade: o app tranca os dados NO APARELHO antes de enviar (AES-GCM com uma chave que
// só abre com a senha ou com o código de recuperação). Este servidor guarda só:
//   - o e-mail (para entrar e para o "esqueci a senha");
//   - um resumo (hash) da prova de senha que o app manda (nunca a senha);
//   - a chave dos dados trancada pela senha e trancada pelo código (sem a senha/código não abre);
//   - o arquivo embaralhado com os dados.
// Nem a dona do servidor consegue ler os dados. Esqueceu a senha: o link do e-mail troca a senha;
// com o código de recuperação (ou com os dados ainda no celular) nada se perde.
//
// Rotas (todas POST com JSON, menos o backup):
//   /api/conta/criar     {email, prova, chaveSenha, chaveCodigo}          → {sessao}
//   /api/conta/entrar    {email, prova}                                    → {sessao, chaveSenha, temBackup}
//   /api/conta/senha     (sessão) {provaAtual, prova, chaveSenha}          → {ok}
//   /api/conta/esqueci   {email}                                           → {ok}  (sempre, para não revelar quem tem conta)
//   /api/conta/redefinir {email, token}                                    → {chaveCodigo, temBackup}  (só confere)
//   /api/conta/redefinir {email, token, prova, chaveSenha, chaveCodigo?, novaChave?} → {sessao}
//   /api/conta/backup    GET/PUT (sessão)                                  → {dados, atualizadoEm}
//   /api/conta/codigo    (sessão) {prova, chaveCodigo}                      → {ok}
//   /api/conta/sair      (sessão)  ·  /api/conta/apagar (sessão) {prova}
//
// Configuração (segredos do Worker, nunca no código):
//   BREVO_CHAVE      chave da API do Brevo (plano grátis: 300 e-mails por dia)
//   EMAIL_REMETENTE  e-mail que aparece como remetente (precisa estar confirmado no Brevo)
//   APP_URL          (opcional) endereço do app; padrão: o GitHub Pages do projeto

export const APP_URL_PADRAO = 'https://arielaamaral-creator.github.io/app-nutricao/';
export const MAX_BACKUP = 12 * 1024 * 1024; // 12 MB por conta (texto base64 do arquivo trancado)
const PARTE = 1_500_000; // D1 aceita até 2 MB por valor: o arquivo é guardado em partes
const MAX_CONTAS = 500;
const DIAS_SESSAO = 180;
export const DIAS_SEM_USO_NUVEM = 365;
const TENTATIVAS = 8; // senha errada seguidas → espera 15 min
const LINK_VALE_MIN = 60;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type',
};
const json = (data, status = 200) => Response.json(data, { status, headers: CORS });

async function sha256(t) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(t)));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function aleatorio(bytes) {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function igual(a, b) {
  const x = new TextEncoder().encode(String(a || ''));
  const y = new TextEncoder().encode(String(b || ''));
  if (!x.length || x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
export const normEmail = (e) => String(e || '').trim().toLowerCase();
const emailOk = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(e);
// Prova de senha e chaves trancadas: texto base64url curto, gerado pelo app.
const b64Ok = (s, max = 400) => typeof s === 'string' && s.length >= 16 && s.length <= max && /^[A-Za-z0-9_\-.:]+$/.test(s);
const provaHash = (sal, prova) => sha256(`${sal}:${prova}`);
const agoraIso = () => new Date().toISOString();

async function corpo(req) { try { return await req.json(); } catch { return null; } }

async function contaPorEmail(env, email) {
  return env.DB.prepare('SELECT * FROM nuvem_contas WHERE email = ?').bind(email).first();
}

async function novaSessao(env, conta) {
  const token = aleatorio(32);
  const agora = agoraIso();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO nuvem_sessoes (token_hash, conta, criada_em, usada_em) VALUES (?, ?, ?, ?)').bind(await sha256(token), conta, agora, agora),
    env.DB.prepare('UPDATE nuvem_contas SET visto_em = ?, falhas = 0, bloqueio_ate = NULL WHERE id = ?').bind(agora, conta),
  ]);
  return token;
}

async function daSessao(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!t) return null;
  const limite = new Date(Date.now() - DIAS_SESSAO * 864e5).toISOString();
  const s = await env.DB.prepare('SELECT s.token_hash, c.* FROM nuvem_sessoes s JOIN nuvem_contas c ON c.id = s.conta WHERE s.token_hash = ? AND s.usada_em > ?')
    .bind(await sha256(t), limite).first();
  if (!s) return null;
  const agora = agoraIso();
  await env.DB.batch([
    env.DB.prepare('UPDATE nuvem_sessoes SET usada_em = ? WHERE token_hash = ?').bind(agora, s.token_hash),
    env.DB.prepare('UPDATE nuvem_contas SET visto_em = ? WHERE id = ?').bind(agora, s.id),
  ]);
  return s;
}

async function temBackup(env, conta) {
  const r = await env.DB.prepare('SELECT atualizado_em FROM nuvem_backup WHERE conta = ?').bind(conta).first();
  return r?.atualizado_em || null;
}

export async function apagarNuvem(env, conta) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM nuvem_partes WHERE conta = ?').bind(conta),
    env.DB.prepare('DELETE FROM nuvem_backup WHERE conta = ?').bind(conta),
    env.DB.prepare('DELETE FROM nuvem_sessoes WHERE conta = ?').bind(conta),
    env.DB.prepare('DELETE FROM nuvem_contas WHERE id = ?').bind(conta),
  ]);
}

/** Apaga contas sem nenhum uso há DIAS_SEM_USO_NUVEM dias e links/sessões vencidos. */
export async function limparNuvem(env, agora = Date.now()) {
  const limite = new Date(agora - DIAS_SEM_USO_NUVEM * 864e5).toISOString();
  const velhas = (await env.DB.prepare('SELECT id FROM nuvem_contas WHERE COALESCE(visto_em, criada_em) < ?').bind(limite).all()).results;
  for (const c of velhas) await apagarNuvem(env, c.id);
  const sess = new Date(agora - DIAS_SESSAO * 864e5).toISOString();
  await env.DB.prepare('DELETE FROM nuvem_sessoes WHERE usada_em < ?').bind(sess).run();
  return velhas.length;
}

// ---------- rotas ----------

async function criar(req, env) {
  const b = await corpo(req);
  const email = normEmail(b?.email);
  if (!emailOk(email)) return json({ erro: 'E-mail inválido.' }, 400);
  if (!b64Ok(b?.prova) || !b64Ok(b?.chaveSenha) || !b64Ok(b?.chaveCodigo)) return json({ erro: 'Dados incompletos.' }, 400);
  if (await contaPorEmail(env, email)) return json({ erro: 'Já existe uma conta com esse e-mail. Toque em Entrar.' }, 409);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM nuvem_contas').first();
  if ((n?.n || 0) >= Number(env.NUVEM_MAX_CONTAS || MAX_CONTAS)) return json({ erro: 'O servidor está cheio. Use o backup em arquivo.' }, 503);
  const id = crypto.randomUUID();
  const sal = aleatorio(16);
  await env.DB.prepare('INSERT INTO nuvem_contas (id, email, sal, prova_hash, chave_senha, chave_codigo, criada_em, visto_em, falhas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)')
    .bind(id, email, sal, await provaHash(sal, b.prova), b.chaveSenha, b.chaveCodigo, agoraIso(), agoraIso()).run();
  return json({ ok: true, sessao: await novaSessao(env, id) });
}

async function entrar(req, env) {
  const b = await corpo(req);
  const email = normEmail(b?.email);
  const errada = json({ erro: 'E-mail ou senha não conferem.' }, 401);
  if (!emailOk(email) || !b64Ok(b?.prova)) return errada;
  const c = await contaPorEmail(env, email);
  if (!c) return errada;
  if (c.bloqueio_ate && c.bloqueio_ate > agoraIso()) return json({ erro: 'Muitas tentativas. Espere 15 minutos ou use "Esqueci a senha".' }, 429);
  if (!igual(await provaHash(c.sal, b.prova), c.prova_hash)) {
    const falhas = (c.falhas || 0) + 1;
    const bloqueio = falhas >= TENTATIVAS ? new Date(Date.now() + 15 * 60000).toISOString() : null;
    await env.DB.prepare('UPDATE nuvem_contas SET falhas = ?, bloqueio_ate = ? WHERE id = ?').bind(bloqueio ? 0 : falhas, bloqueio, c.id).run();
    return errada;
  }
  return json({ ok: true, sessao: await novaSessao(env, c.id), chaveSenha: c.chave_senha, temBackup: await temBackup(env, c.id) });
}

async function trocarSenha(req, env) {
  const c = await daSessao(req, env);
  if (!c) return json({ erro: 'sessão' }, 401);
  const b = await corpo(req);
  if (!b64Ok(b?.provaAtual) || !b64Ok(b?.prova) || !b64Ok(b?.chaveSenha)) return json({ erro: 'Dados incompletos.' }, 400);
  if (!igual(await provaHash(c.sal, b.provaAtual), c.prova_hash)) return json({ erro: 'A senha atual não confere.' }, 401);
  const sal = aleatorio(16);
  await env.DB.prepare('UPDATE nuvem_contas SET sal = ?, prova_hash = ?, chave_senha = ? WHERE id = ?')
    .bind(sal, await provaHash(sal, b.prova), b.chaveSenha, c.id).run();
  return json({ ok: true });
}

export function emailRedefinir(link) {
  return `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;color:#2a1a24">
  <h2 style="color:#420a33">Nutri de Bolso</h2>
  <p>Recebemos um pedido para criar uma senha nova na sua conta.</p>
  <p><a href="${link}" style="display:inline-block;background:#420a33;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">Criar senha nova</a></p>
  <p style="font-size:14px">O link vale por ${LINK_VALE_MIN} minutos e só funciona uma vez. Abra no celular onde você usa o app.</p>
  <p style="font-size:14px;color:#666">Se não foi você, ignore este e-mail: sua senha continua a mesma.</p></div>`;
}

async function enviarEmail(env, para, assunto, html) {
  if (env.ENVIAR_EMAIL) return env.ENVIAR_EMAIL(para, assunto, html); // testes
  if (!env.BREVO_CHAVE || !env.EMAIL_REMETENTE) throw new Error('envio de e-mail não configurado');
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': String(env.BREVO_CHAVE).trim(), 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Nutri de Bolso', email: String(env.EMAIL_REMETENTE).trim() },
      to: [{ email: para }], subject: assunto, htmlContent: html,
    }),
  });
  if (!res.ok) throw new Error(`Brevo respondeu ${res.status}`);
}

async function esqueci(req, env) {
  const b = await corpo(req);
  const email = normEmail(b?.email);
  if (!emailOk(email)) return json({ erro: 'E-mail inválido.' }, 400);
  if (!env.ENVIAR_EMAIL && (!env.BREVO_CHAVE || !env.EMAIL_REMETENTE)) return json({ erro: 'O envio de e-mail ainda não foi ligado neste servidor.' }, 503);
  const c = await contaPorEmail(env, email);
  if (c) {
    // No máximo 3 links por hora para o mesmo e-mail.
    const hora = new Date(Date.now() - 3600000).toISOString();
    const recentes = await env.DB.prepare('SELECT COUNT(*) AS n FROM nuvem_links WHERE conta = ? AND criado_em > ?').bind(c.id, hora).first();
    if ((recentes?.n || 0) < 3) {
      const token = aleatorio(24);
      await env.DB.batch([
        env.DB.prepare('DELETE FROM nuvem_links WHERE conta = ? AND criado_em <= ?').bind(c.id, hora),
        env.DB.prepare('INSERT INTO nuvem_links (token_hash, conta, criado_em) VALUES (?, ?, ?)').bind(await sha256(token), c.id, agoraIso()),
      ]);
      const app = (env.APP_URL || APP_URL_PADRAO).replace(/#.*$/, '');
      const dados = btoa(JSON.stringify({ u: new URL(req.url).origin, e: email, t: token })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      try { await enviarEmail(env, email, 'Criar senha nova no Nutri de Bolso', emailRedefinir(`${app}#redefinir=${dados}`)); } catch (e) { return json({ erro: 'Não consegui mandar o e-mail agora. Tente de novo mais tarde.' }, 502); }
    }
  }
  return json({ ok: true });
}

async function redefinir(req, env) {
  const b = await corpo(req);
  const email = normEmail(b?.email);
  const vencido = json({ erro: 'Esse link venceu ou já foi usado. Peça outro em "Esqueci a senha".' }, 410);
  if (!emailOk(email) || typeof b?.token !== 'string' || b.token.length < 16) return vencido;
  const c = await contaPorEmail(env, email);
  if (!c) return vencido;
  const desde = new Date(Date.now() - LINK_VALE_MIN * 60000).toISOString();
  const th = await sha256(b.token);
  const link = await env.DB.prepare('SELECT token_hash FROM nuvem_links WHERE token_hash = ? AND conta = ? AND criado_em > ?').bind(th, c.id, desde).first();
  if (!link) return vencido;
  // Primeiro passo: só confere o link e devolve a chave trancada pelo código de recuperação.
  if (!b.prova) return json({ ok: true, chaveCodigo: c.chave_codigo, temBackup: await temBackup(env, c.id) });
  if (!b64Ok(b.prova) || !b64Ok(b.chaveSenha) || (b.chaveCodigo && !b64Ok(b.chaveCodigo))) return json({ erro: 'Dados incompletos.' }, 400);
  const sal = aleatorio(16);
  const stmts = [
    env.DB.prepare('UPDATE nuvem_contas SET sal = ?, prova_hash = ?, chave_senha = ?, chave_codigo = ?, falhas = 0, bloqueio_ate = NULL WHERE id = ?')
      .bind(sal, await provaHash(sal, b.prova), b.chaveSenha, b.chaveCodigo || c.chave_codigo, c.id),
    env.DB.prepare('DELETE FROM nuvem_links WHERE conta = ?').bind(c.id),
    env.DB.prepare('DELETE FROM nuvem_sessoes WHERE conta = ?').bind(c.id), // sai dos outros aparelhos
  ];
  // Chave nova (sem código e sem os dados): a cópia antiga não abre mais, então sai.
  if (b.novaChave) stmts.push(env.DB.prepare('DELETE FROM nuvem_partes WHERE conta = ?').bind(c.id), env.DB.prepare('DELETE FROM nuvem_backup WHERE conta = ?').bind(c.id));
  await env.DB.batch(stmts);
  return json({ ok: true, sessao: await novaSessao(env, c.id) });
}

async function backup(req, env) {
  const c = await daSessao(req, env);
  if (!c) return json({ erro: 'sessão' }, 401);
  if (req.method === 'GET') {
    const r = await env.DB.prepare('SELECT atualizado_em FROM nuvem_backup WHERE conta = ?').bind(c.id).first();
    if (!r) return json({ dados: null, atualizadoEm: null });
    const partes = (await env.DB.prepare('SELECT dados FROM nuvem_partes WHERE conta = ? ORDER BY n').bind(c.id).all()).results;
    return json({ dados: partes.map((p) => p.dados).join(''), atualizadoEm: r.atualizado_em });
  }
  if (req.method === 'PUT') {
    const b = await corpo(req);
    const dados = b?.dados;
    if (typeof dados !== 'string' || !dados || !/^[A-Za-z0-9_\-.:]+$/.test(dados.slice(0, 200))) return json({ erro: 'faltou o arquivo' }, 400);
    if (dados.length > MAX_BACKUP) return json({ erro: 'grande', limite: MAX_BACKUP }, 413);
    const atualizadoEm = String(b.atualizadoEm || agoraIso()).slice(0, 40);
    const stmts = [
      env.DB.prepare('DELETE FROM nuvem_partes WHERE conta = ?').bind(c.id),
      env.DB.prepare('INSERT INTO nuvem_backup (conta, atualizado_em, tamanho) VALUES (?, ?, ?) ON CONFLICT(conta) DO UPDATE SET atualizado_em = excluded.atualizado_em, tamanho = excluded.tamanho').bind(c.id, atualizadoEm, dados.length),
    ];
    for (let i = 0, n = 0; i < dados.length; i += PARTE, n++) stmts.push(env.DB.prepare('INSERT INTO nuvem_partes (conta, n, dados) VALUES (?, ?, ?)').bind(c.id, n, dados.slice(i, i + PARTE)));
    await env.DB.batch(stmts);
    return json({ ok: true, atualizadoEm });
  }
  return json({ erro: 'método' }, 405);
}

// Código de recuperação novo (a pessoa perdeu o antigo e ainda está com a conta aberta).
async function trocarCodigo(req, env) {
  const c = await daSessao(req, env);
  if (!c) return json({ erro: 'sessão' }, 401);
  const b = await corpo(req);
  if (!b64Ok(b?.prova) || !b64Ok(b?.chaveCodigo)) return json({ erro: 'Dados incompletos.' }, 400);
  if (!igual(await provaHash(c.sal, b.prova), c.prova_hash)) return json({ erro: 'A senha não confere.' }, 401);
  await env.DB.prepare('UPDATE nuvem_contas SET chave_codigo = ? WHERE id = ?').bind(b.chaveCodigo, c.id).run();
  return json({ ok: true });
}

async function sair(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (t) await env.DB.prepare('DELETE FROM nuvem_sessoes WHERE token_hash = ?').bind(await sha256(t)).run();
  return json({ ok: true });
}

async function apagar(req, env) {
  const c = await daSessao(req, env);
  if (!c) return json({ erro: 'sessão' }, 401);
  const b = await corpo(req);
  if (!b64Ok(b?.prova) || !igual(await provaHash(c.sal, b.prova), c.prova_hash)) return json({ erro: 'A senha não confere.' }, 401);
  await apagarNuvem(env, c.id);
  return json({ ok: true });
}

const ROTAS = { criar, entrar, senha: trocarSenha, codigo: trocarCodigo, esqueci, redefinir, backup, sair, apagar };

/** Atende /api/conta/*; devolve null se não for uma rota daqui. */
export async function nuvem(req, env) {
  const m = new URL(req.url).pathname.match(/^\/api\/conta\/([a-z]+)$/);
  const rota = m && ROTAS[m[1]];
  if (!rota) return null;
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (m[1] !== 'backup' && req.method !== 'POST') return json({ erro: 'método' }, 405);
  return rota(req, env);
}
