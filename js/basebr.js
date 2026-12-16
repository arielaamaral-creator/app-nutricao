// Base brasileira de alimentos genéricos (sem marca), grátis e sem internet depois de baixada:
// Tabela TACO 4ª ed. (NEPA/Unicamp) + Tabela de Composição Nutricional dos Alimentos
// Consumidos no Brasil (IBGE, POF 2008-2009). Valores por 100 g de parte comestível.
// O arquivo é gerado por tools/base-alimentos/ e fica em data/alimentos-br.json.
import { norm } from './lookup.js';
import { medidaPadrao, ehCaseira } from './medidas.js';

let BASE = null;
let loading = null;

const FONTE = { t: 'Tabela TACO (Unicamp)', i: 'Tabela IBGE (POF)' };

export function rowToFood(r) {
  const [id, nome, cat, kcal, p, c, f, fib, kw] = r;
  // "Zero" é como a gente procura refrigerante/suco diet ou light.
  const zero = /refrigerante|cola|guaran|suco|refresco|cha |chá|mate|tonica|tônica/i.test(nome) && /diet|light/i.test(nome) ? ' zero' : '';
  const food = { nome, cat, kcal, p, c, f, fib, kw: (kw || '') + zero, grupo: 'outros', baseId: id, fonte: FONTE[id[0]] || 'Tabela brasileira' };
  const m = medidaPadrao({ ...food, unidade: null });
  food.unidade = ehCaseira(m) ? { nome: m.nome, g: m.g } : { nome: 'porção', g: 100 };
  return food;
}

export function setBase(rows) {
  BASE = rows.map(rowToFood);
  for (const f of BASE) f._n = tokens(f.nome + ' ' + f.kw);
  return BASE;
}

export function baseReady() { return !!BASE; }
export function baseFoods() { return BASE || []; }

/** Baixa a base uma vez (o service worker guarda para usar sem internet). */
export function loadBase(url = 'data/alimentos-br.json') {
  if (BASE) return Promise.resolve(BASE);
  loading ||= fetch(url).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(setBase)
    .catch((e) => { loading = null; throw e; });
  return loading;
}

const STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'a', 'o', 'na', 'no', 'ao', 'para']);

export function tokens(s) {
  return norm(s).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean);
}

function queryWords(q) {
  return tokens(q).filter((w) => !STOP.has(w));
}

// Uma palavra digitada casa com o começo de alguma palavra do nome (aceita plural: "ovos" → "ovo").
function wordHit(w, toks) {
  const sing = w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : null;
  let exact = false, hit = false;
  for (const t of toks) {
    if (t === w || t === sing) { exact = true; hit = true; break; }
    if (t.startsWith(w) || (sing && t.startsWith(sing))) hit = true;
  }
  return hit ? (exact ? 2 : 1) : 0;
}

const MENOS = ['doce', 'mingau', 'sopa', 'barra', 'calda', 'cru', 'crua', 'light', 'diet', 'organico', 'organica', 'enlatado', 'desidratado', 'congelado'];

/** Nota de quanto um alimento combina com a busca (null = não combina). */
export function scoreFood(words, toks, nome) {
  if (!words.length) return null;
  let s = 0;
  for (const w of words) {
    const h = wordHit(w, toks);
    if (!h) return null;
    s += h * 2;
  }
  if (toks[0]?.startsWith(words[0])) s += 5;
  if (toks[0] === words[0] || toks[0] === words[0].replace(/s$/, '')) s += 2;
  for (const m of MENOS) if (toks.includes(m) && !words.includes(m)) s -= 1.5;
  s -= (nome.length / 40);
  return s;
}

/**
 * Busca em várias listas ao mesmo tempo e devolve uma lista só, mais relevante primeiro.
 * fontes: [{ itens, bonus, tipo }]; repetidos (mesmo nome) ficam só uma vez.
 */
export function rankSearch(q, fontes, limit = 40) {
  const words = queryWords(q);
  if (!words.length) return [];
  const out = [];
  for (const { itens, bonus = 0, tipo } of fontes) {
    for (const f of itens) {
      const toks = f._n || tokens(f.nome + ' ' + (f.marca || '') + ' ' + (f.kw || ''));
      const s = scoreFood(words, toks, f.nome);
      if (s !== null) out.push({ food: f, tipo, s: s + bonus });
    }
  }
  out.sort((a, b) => b.s - a.s);
  const seen = new Set(), res = [];
  for (const r of out) {
    const k = norm(r.food.nome) + '|' + norm(r.food.marca || '');
    if (seen.has(k)) continue;
    seen.add(k);
    res.push(r);
    if (res.length >= limit) break;
  }
  return res;
}

/** Busca só na base brasileira (para testes e para a lista de Alimentos). */
export function searchBase(q, limit = 30) {
  if (!BASE) return [];
  return rankSearch(q, [{ itens: BASE, tipo: 'base' }], limit).map((r) => r.food);
}
