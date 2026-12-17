// "Minha casa": quem mora junto come os mesmos pratos, cada pessoa na porção do próprio objetivo.
// - O cardápio da casa (quais pratos em cada refeição) fica no servidor; o primeiro aparelho que precisa de um dia
//   monta esse dia (sem nada que alguém da casa não come) e os outros usam o mesmo.
// - Cada pessoa pode comer outra coisa só ela (escolher outra receita na refeição): o resto da casa não muda.
// - Cada aparelho manda as porções dele nas refeições da casa, para quem cozinha somar nas compras e no preparo.
// O que vai para o servidor: nome, o que a pessoa não come e as porções. Peso, medidas, ciclo e metas ficam no aparelho.
import { planDay, MEALS } from './menu.js';
import { FOOD_BY_ID } from './foods.js';

export const DIAS_CASA = 15; // hoje + 14 (cobre o próximo preparo da semana)
const ALVO_CASA = { kcal: 2000, p: 130, c: 220, f: 60 }; // só para escolher os pratos (as porções são de cada um)

const somaDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const datasDaCasa = (hoje, n = DIAS_CASA) => Array.from({ length: n }, (_, i) => somaDias(hoje, i));

/** Tudo o que alguém da casa não come (o prato da casa serve para todos). */
export function naoComeDaCasa(dados, meuExcluded = []) {
  const s = new Set(meuExcluded);
  for (const m of dados?.membros || []) if (m.id !== dados.eu) for (const id of m.naoCome || []) s.add(id);
  return [...s];
}

// Dados mínimos de uma receita, para quem não tem essa receita no aparelho montar a porção.
export function receitaMinima(r) {
  if (!r) return null;
  return { id: r.id, nome: r.nome, kcal: r.kcal, p: r.p, c: r.c, f: r.f, unidade: r.unidade, ingr: r.ingr || '', categoria: r.categoria || '', ...(r.livro ? { livro: r.livro } : {}), ...(r.pagina ? { pagina: r.pagina } : {}) };
}

/**
 * Pratos da casa num dia: { refeição: { slots: { carb: 'arroz', prot: 'frango', ... }, receita, rx } }.
 * opts: { receitasPorDia, lote, escolhidos: { refeição: receitaId } }
 */
export function pratosDoDia(date, excluded = [], opts = {}) {
  const receitas = { ...(opts.escolhidos || {}) };
  const plan = planDay(ALVO_CASA, { date, meals: {}, extras: [], receitas }, excluded, { receitasPorDia: opts.receitasPorDia ?? 1, ...(opts.lote ? { lote: opts.lote } : {}) });
  const out = {};
  for (const r of plan.meals) {
    if (r.status !== 'pendente' || !r.plan) continue;
    const rec = r.plan.receita ? r.plan.items[0]?.food : null;
    const slots = {};
    if (rec) {
      // Com receita: os acompanhamentos que o app escolheu (arroz, feijão, salada...). O azeite é de cada um.
      for (const it of r.plan.items.slice(1)) if (it.slot && it.slot !== 'receita' && it.slot !== 'gord' && !it.suplemento && !it.adicao) slots[it.slot] = it.food.id;
    } else {
      for (const [k, f] of Object.entries(r.fbs || {})) if (f) slots[k] = f.id;
    }
    out[r.meal.id] = { slots, receita: rec?.id || null, ...(rec ? { rx: receitaMinima(rec) } : {}) };
  }
  return out;
}

/** Receitas dos pratos da casa que este aparelho não tem: entram na tabela para a porção ser montada. */
export function registrarReceitasDaCasa(dados) {
  for (const dia of Object.values(dados?.cardapio || {})) {
    for (const p of Object.values(dia || {})) {
      const r = p?.rx;
      if (!r || FOOD_BY_ID[r.id]) continue;
      FOOD_BY_ID[r.id] = { ...r, grupo: 'receita', receita: true, daCasa: true, unidade: r.unidade?.g ? r.unidade : { nome: 'porção', g: 100 } };
    }
  }
}

/** Pratos da casa para usar no planDay de um dia (prefs.casa), ou null fora da casa. */
export function casaDoDia(dados, date) {
  const d = dados?.cardapio?.[date];
  return d && Object.keys(d).length ? d : null;
}

/** Dias (de hoje a +7) que ainda não têm cardápio da casa, montados neste aparelho. */
export function diasFaltando(dados, hoje, excluded, opts = {}) {
  const out = {};
  for (const date of datasDaCasa(hoje)) {
    const tem = dados?.cardapio?.[date] || {};
    const faltam = MEALS.map((m) => m.id).filter((id) => !tem[id]);
    if (!faltam.length) continue;
    const pratos = pratosDoDia(date, excluded, opts);
    const novos = Object.fromEntries(Object.entries(pratos).filter(([id]) => faltam.includes(id)));
    if (Object.keys(novos).length) out[date] = novos;
  }
  return out;
}

/** Porções desta pessoa nas refeições da casa: { data: { refeição: [[alimento, g], ...] } }. */
export function minhasPorcoes(semana) {
  const out = {};
  for (const d of semana) {
    for (const m of d.meals || []) {
      if (!m.casa) continue;
      (out[d.date] ||= {})[m.id] = (m.items || []).filter((it) => it.food && it.g > 0 && !it.suplemento).map((it) => [it.food.id, Math.round(it.g)]);
    }
  }
  return out;
}

/** Porções das outras pessoas, no formato das refeições do preparo: [{ date, meals: [{ id, nome, kind, pessoa, items }] }]. */
export function porcoesDosOutros(dados, datas) {
  const outros = (dados?.membros || []).filter((m) => m.id !== dados.eu);
  return datas.map((date) => ({
    date,
    meals: outros.flatMap((p) => Object.entries(p.porcoes?.[date] || {}).map(([id, itens]) => {
      const meal = MEALS.find((m) => m.id === id);
      return {
        id, nome: meal?.nome || id, kind: meal && !meal.lanche && (id === 'almoco' || id === 'jantar') ? 'principal' : 'lanche', pessoa: p.nome,
        items: itens.filter(([f]) => FOOD_BY_ID[f]).map(([f, g]) => ({ food: FOOD_BY_ID[f], g })),
      };
    })),
  }));
}

/** Itens das outras pessoas (para a lista de compras). */
export function itensDosOutros(dados, datas) {
  return porcoesDosOutros(dados, datas).flatMap((d) => d.meals.flatMap((m) => m.items.map((it) => ({ foodId: it.food.id, g: it.g }))));
}

// ---------- Link de convite ----------
const b64url = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function linkDaCasa(cfg, base) { return `${base}#casa=${b64url({ u: cfg.url, c: cfg.casa, k: cfg.chave, n: cfg.nome })}`; }
export function lerLinkDaCasa(texto) {
  const m = String(texto || '').match(/casa=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
    return o?.u && o?.c && o?.k ? { url: o.u, casa: o.c, chave: o.k, nome: o.n || 'Casa' } : null;
  } catch { return null; }
}

// ---------- Servidor ----------
async function chamar(url, method, token, body) {
  const res = await fetch(url.replace(/\/+$/, '') + '/api/casa', {
    method,
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(j.erro || `Servidor respondeu ${res.status}.`); e.status = res.status; throw e; }
  return j;
}
export const criarCasa = (url, nome, eu) => chamar(url, 'POST', null, { acao: 'criar', nome, eu });
export const entrarNaCasa = (url, casa, chave, eu) => chamar(url, 'POST', null, { acao: 'entrar', casa, chave, eu });
export const lerCasa = (cfg) => chamar(cfg.url, 'GET', cfg.token);
export const atualizarEu = (cfg, dados) => chamar(cfg.url, 'PUT', cfg.token, dados);
export const gravarDias = (cfg, dias) => chamar(cfg.url, 'POST', cfg.token, { acao: 'cardapio', dias });
export const trocarPrato = (cfg, date, refeicao, prato) => chamar(cfg.url, 'POST', cfg.token, { acao: 'trocar', date, refeicao, prato });
export const sairDaCasa = (cfg) => chamar(cfg.url, 'DELETE', cfg.token);
