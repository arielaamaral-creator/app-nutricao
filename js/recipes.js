// Receitas: ingredientes da tabela + rendimento -> vira um "alimento" por porção.
import acervo from './acervo.js';
import { lerPreparos } from './preparos.js';
import { FOOD_BY_ID } from './foods.js';

// Receitas que já vêm no app. As que você cadastrar ficam salvas no aparelho.
export const BUILTIN_RECIPES = [
  {
    id: 'b_crepioca', nome: 'Crepioca', rendimento: 1, tempo: '10 min',
    ingredientes: [['ovo', 100], ['tapioca', 20], ['minas', 30]],
    preparo: 'Bata os ovos com a goma de tapioca e uma pitada de sal. Despeje numa frigideira antiaderente aquecida, espalhe e deixe firmar. Recheie com o queijo, dobre e sirva.',
  },
  {
    id: 'b_panqueca', nome: 'Panqueca de banana e aveia', rendimento: 1, tempo: '10 min',
    ingredientes: [['banana', 70], ['ovo', 50], ['aveia', 20]],
    preparo: 'Amasse a banana, misture o ovo e a aveia. Doure dos dois lados em frigideira antiaderente. Fica ótima com canela.',
  },
  {
    id: 'b_overnight', nome: 'Overnight oats', rendimento: 1, tempo: '5 min + geladeira',
    ingredientes: [['aveia', 30], ['iogurte', 170], ['chia', 10], ['morango', 100]],
    preparo: 'Misture aveia, iogurte e chia num pote. Cubra com as frutas e deixe na geladeira de um dia para o outro.',
  },
  {
    id: 'b_frango', nome: 'Frango desfiado temperado', rendimento: 5, tempo: '30 min',
    ingredientes: [['frango', 500], ['tomate', 150], ['azeite', 10]],
    preparo: 'Cozinhe o peito de frango com sal, alho e louro, desfie. Refogue cebola e alho no azeite, junte o tomate picado e o frango, ajuste o sal e finalize com cheiro-verde. Rende 5 porções para a semana.',
  },
  {
    id: 'b_omelete', nome: 'Omelete de forno com legumes', rendimento: 4, tempo: '35 min',
    ingredientes: [['ovo', 400], ['legumes', 300], ['mucarela', 60], ['leite', 100]],
    preparo: 'Bata os ovos com o leite, sal e pimenta. Misture os legumes picados e o queijo. Asse em forma untada a 180 °C por cerca de 25 minutos.',
  },
  {
    id: 'b_bowl', nome: 'Bowl de carne moída com arroz e feijão', rendimento: 1, tempo: '15 min',
    ingredientes: [['arroz', 100], ['feijaoCarioca', 100], ['carneMoida', 100], ['salada', 80], ['azeite', 5]],
    preparo: 'Monte o bowl com arroz, feijão e carne moída refogada. Complete com salada e um fio de azeite.',
  },
  {
    id: 'b_salpicao', nome: 'Salpicão leve', rendimento: 3, tempo: '20 min',
    ingredientes: [['frango', 300], ['cenoura', 60], ['milho', 60], ['iogurte', 170], ['ervilha', 40]],
    preparo: 'Desfie o frango cozido. Misture cenoura ralada, milho e ervilha. Tempere o iogurte com sal, limão e mostarda e misture tudo. Sirva gelado.',
  },
  {
    id: 'b_mousse', nome: 'Mousse proteico de chocolate', rendimento: 1, tempo: '5 min',
    ingredientes: [['iogurteGrego', 100], ['whey', 15]],
    preparo: 'Misture o iogurte grego com o whey de chocolate (e uma colher de cacau em pó, se quiser) até ficar cremoso. Leve ao freezer por 15 minutos.',
  },
];

/** Normaliza uma receita (ingredientes como [{foodId, g}]). */
export function normalizeRecipe(r) {
  return {
    ...r,
    ingredientes: (r.ingredientes || []).map((i) => (Array.isArray(i) ? { foodId: i[0], g: i[1] } : i)),
  };
}

export function recipeTotals(r) {
  const tot = { kcal: 0, p: 0, c: 0, f: 0, g: 0 };
  for (const i of r.ingredientes) {
    const f = FOOD_BY_ID[i.foodId];
    if (!f) continue;
    const k = i.g / 100;
    tot.kcal += f.kcal * k; tot.p += f.p * k; tot.c += f.c * k; tot.f += f.f * k; tot.g += i.g;
  }
  return tot;
}

/** Converte a receita em alimento (valores por 100 g; 1 unidade = 1 porção). */
export function recipeFood(r) {
  const t = recipeTotals(r);
  if (!t.g) return null;
  const k = 100 / t.g;
  return {
    id: 'r_' + r.id, nome: r.nome, grupo: 'receita', receita: true, builtin: r.id.startsWith('b_'),
    kcal: t.kcal * k, p: t.p * k, c: t.c * k, f: t.f * k,
    unidade: { nome: 'porção', g: t.g / (r.rendimento || 1) }, porUnidade: true, maxUnidades: 4,
  };
}

export function allRecipes(userRecipes = []) {
  return [...BUILTIN_RECIPES, ...userRecipes].map(normalizeRecipe);
}

// Arquivo interno somente para leitura. Os dados pessoais só armazenam referências e importações.
export const ACERVO = lerPreparos(acervo);
const fichas = new Map(ACERVO.map((r, i) => [r.id, i + 1]));
export const numeroFicha = (id) => fichas.get(id);

export function importedRecipes(state) {
  const extra = new Map();
  for (const r of state.receitasLivros || []) {
    if (r?.id && !fichas.has(r.id)) extra.set(r.id, r);
  }
  return Array.from(extra.values());
}

export function bookRecipes(state) {
  const extra = importedRecipes(state);
  return extra.length ? ACERVO.concat(extra) : ACERVO;
}


export const BOOK_CATEGORIES = {
  cafe: 'Café e lanches', principal: 'Pratos principais', salada: 'Saladas', basico: 'Básicos e molhos',
  petisco: 'Petiscos', sobremesa: 'Doces e sobremesas', bebida: 'Bebidas', outros: 'Outros',
};

const okMacros = (m) => m && ['kcal', 'p', 'c', 'f'].every((k) => Number.isFinite(Number(m[k])) && Number(m[k]) >= 0);

/** Lê o arquivo de receitas dos livros. Devolve { receitas } ou { erro }. */
export function parseBookFile(text) {
  let d;
  try { d = typeof text === 'string' ? JSON.parse(text) : text; } catch { return { erro: 'Esse arquivo não é um JSON válido.' }; }
  const list = Array.isArray(d) ? d : d?.receitas;
  if (!Array.isArray(list)) return { erro: 'Não encontrei receitas nesse arquivo.' };
  const receitas = list
    .filter((r) => r && typeof r.nome === 'string' && r.nome.trim() && okMacros(r.macros))
    .map((r, i) => ({
      id: String(r.id || `l_${i}`).startsWith('l_') ? String(r.id || `l_${i}`) : `l_${r.id}`,
      nome: r.nome.trim().slice(0, 120),
      livro: String(r.livro || 'Livro').slice(0, 80),
      pagina: Number(r.pagina) || null,
      categoria: BOOK_CATEGORIES[r.categoria] ? r.categoria : 'outros',
      ingredientesTexto: (Array.isArray(r.ingredientesTexto) ? r.ingredientesTexto : []).map(String).slice(0, 40),
      macros: { kcal: +r.macros.kcal, p: +r.macros.p, c: +r.macros.c, f: +r.macros.f },
      estimado: !!r.estimado,
      rendimento: String(r.rendimento || ''),
      porcao: String(r.porcao || ''),
      ...(/^https:\/\//.test(r.link || '') ? { link: String(r.link) } : {}),
      ...(Array.isArray(r.preparo) ? { preparo: r.preparo.map(String).slice(0, 40), preparoSugerido: !!r.preparoSugerido, notaPreparo: String(r.notaPreparo || '') } : {}),
    }));
  if (!receitas.length) return { erro: 'Nenhuma receita com calorias e macros nesse arquivo.' };
  return { receitas };
}

/** Receita de livro vira alimento: 1 porção = valores informados no livro (ou estimados). */
export function bookRecipeFood(r) {
  const m = r.macros;
  return {
    id: 'r_' + r.id, nome: r.nome, grupo: 'receita', receita: true, livro: r.livro, pagina: r.pagina, categoria: r.categoria,
    kcal: m.kcal, p: m.p, c: m.c, f: m.f,
    unidade: { nome: 'porção', g: 100 }, porUnidade: true, maxUnidades: 3,
    // Ingredientes (só para o app entender o prato e montar a refeição em volta dele).
    ingr: norm((r.ingredientesTexto || []).join(' ')).slice(0, 600),
  };
}

/** Todas as receitas como alimentos (as do app, as suas e as dos livros). */
export function recipeFoods(state) {
  return [
    ...allRecipes(state.receitas || []).map(recipeFood).filter(Boolean),
    ...bookRecipes(state).map(bookRecipeFood),
  ];
}

export const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const internalIndex = new WeakMap();
const pt = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
function searchable(r) {
  if (internalIndex.has(r)) return internalIndex.get(r);
  const name = norm(r.nome);
  const text = { name, all: name + ' ' + norm((r.ingredientesTexto || []).join(' ')) };
  if (fichas.has(r.id)) internalIndex.set(r, text);
  return text;
}

/** Busca nas receitas dos livros por nome ou ingrediente, com filtros opcionais. */
export function searchBookRecipes(list, q = '', { livro = '', categoria = '' } = {}) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  return (list || []).filter((r) => {
    if (livro && r.livro !== livro) return false;
    if (categoria && r.categoria !== categoria) return false;
    if (!words.length) return true;
    const { all } = searchable(r);
    return words.every((w) => all.includes(w));
  }).sort((a, b) => {
    if (words.length) {
      const an = words.every((w) => searchable(a).name.includes(w)), bn = words.every((w) => searchable(b).name.includes(w));
      if (an !== bn) return an ? -1 : 1;
    }
    return pt.compare(a.nome, b.nome);
  });
}
