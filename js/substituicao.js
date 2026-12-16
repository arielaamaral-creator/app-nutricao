// Tabela de substituição: sem um alimento em casa, troque por outro que faz o mesmo papel no prato,
// na quantidade que entrega o mesmo nutriente principal (carboidrato por carboidrato, proteína por proteína...).
import { FOODS, FOOD_BY_ID } from './foods.js';
import { macrosOf } from './menu.js';

// Grupos de troca, como na lista de substituição da nutricionista.
// key: nutriente que define a quantidade equivalente.
export const GRUPOS_TROCA = {
  leve: [
    { id: 'paes', nome: 'Pães, tapioca e cuscuz', key: 'c', ref: ['paoFrances', 50], ids: ['paoFrances', 'paoIntegral', 'paoForma', 'paoSirio', 'wrap', 'torrada', 'biscoitoArroz', 'tapioca', 'cuscuz', 'batataDoce', 'inhame', 'milho'] },
    { id: 'cereais', nome: 'Cereais', key: 'c', ref: ['aveia', 30], ids: ['aveia', 'granola', 'flocosMilho'] },
    { id: 'recheios', nome: 'Ovos, queijos e frios', key: 'p', ref: ['ovo', 100], ids: ['ovo', 'clara', 'minas', 'ricota', 'cottage', 'mucarela', 'peru', 'frango', 'atum'] },
    { id: 'lacteos', nome: 'Iogurtes, leites e whey', key: 'p', ref: ['iogurte', 170], ids: ['iogurte', 'iogurteGrego', 'iogurteProteico', 'leite', 'leiteIntegral', 'whey', 'albumina'] },
    { id: 'oleaginosas', nome: 'Castanhas, pastas e sementes', key: 'f', ref: ['castanha', 8], ids: ['castanha', 'caju', 'amendoa', 'nozes', 'amendoim', 'pastaAmendoim', 'chia', 'linhaca', 'abacate', 'manteiga'] },
  ],
  principal: [
    { id: 'carbos', nome: 'Arroz, massas e tubérculos', key: 'c', ref: ['arroz', 100], ids: ['arroz', 'arrozInt', 'macarrao', 'macarraoInt', 'batata', 'batataDoce', 'mandioca', 'mandioquinha', 'inhame', 'abobora', 'quinoa', 'cuscuz', 'polenta', 'milho', 'farinhaMandioca'] },
    { id: 'feijoes', nome: 'Feijões e leguminosas', key: 'kcal', ref: ['feijaoCarioca', 100], ids: ['feijaoCarioca', 'feijaoPreto', 'feijaoBranco', 'lentilha', 'graoBico', 'ervilha', 'edamame'] },
    { id: 'carnes', nome: 'Carnes, peixes e ovos', key: 'p', ref: ['frango', 100], ids: ['frango', 'coxaFrango', 'patinho', 'carneMoida', 'alcatra', 'lombo', 'figado', 'tilapia', 'merluza', 'salmao', 'sardinha', 'atum', 'atumOleo', 'camarao', 'ovo', 'tofu'] },
    { id: 'gorduras', nome: 'Azeite e gorduras', key: 'f', ref: ['azeite', 8], ids: ['azeite', 'abacate', 'oleoCoco', 'manteiga'] },
  ],
  todas: [
    { id: 'frutas', nome: 'Frutas', key: 'kcal', ref: ['banana', 70], ids: ['banana', 'bananaNanica', 'maca', 'pera', 'mamao', 'morango', 'laranja', 'mexerica', 'manga', 'abacaxi', 'melancia', 'melao', 'uva', 'kiwi', 'goiaba', 'mirtilo', 'caqui'] },
    { id: 'vegetais', nome: 'Verduras e legumes', key: 'g', ref: ['legumes', 100], ids: ['salada', 'legumes', 'alface', 'tomate', 'pepino', 'cenoura', 'repolho', 'couve', 'espinafre', 'brocolis', 'couveFlor', 'abobrinha', 'beterraba', 'chuchu', 'berinjela', 'vagem'] },
  ],
};

// Grupo do alimento quando ele não está em nenhum grupo de troca (alimento cadastrado por ela, por exemplo).
const KEY_DO_GRUPO = { carb: 'c', leguminosa: 'kcal', proteina: 'p', laticinio: 'p', fruta: 'kcal', gordura: 'f', vegetal: 'g' };

const tipoRefeicao = (kind) => (kind === 'principal' ? 'principal' : 'leve');

/** Grupo de troca do alimento, olhando primeiro o tipo da refeição (pão no café, arroz no almoço). */
export function grupoDe(foodId, kind = 'leve') {
  const t = tipoRefeicao(kind);
  const ordem = [...GRUPOS_TROCA[t], ...GRUPOS_TROCA.todas, ...GRUPOS_TROCA[t === 'principal' ? 'leve' : 'principal']];
  return ordem.find((g) => g.ids.includes(foodId)) || null;
}

/** Quantidade de `para` que entrega o mesmo nutriente de `g` gramas de `de`. */
export function gramasEquivalentes(de, g, para, key) {
  if (key === 'g') return arred(para, g);
  let k = key;
  if (!(de[k] > 0) || !(para[k] > 0)) k = 'kcal';
  if (!(para[k] > 0)) return null;
  return arred(para, (de[k] * g) / para[k]);
}

// Porção que ninguém come de uma vez (5 ovos, 400 g de tofu) não entra como troca.
export function porcaoReal(food, g) {
  if (!(g > 0)) return false;
  if (food.porUnidade) return g / food.unidade.g <= (food.maxUnidades || 6);
  return food.grupo === 'vegetal' || g <= 350;
}

function arred(food, g) {
  if (!(g > 0)) return null;
  if (food.porUnidade) {
    const u = food.unidade.g;
    return Math.max(1, Math.round(g / u)) * u;
  }
  const step = food.unidade.g <= 5 ? food.unidade.g / 2 : 5;
  return Math.max(step, Math.round(g / step) * step);
}

const valido = (f, excluded) => f && !f.receita && !f.livro && !excluded.includes(f.id);

/**
 * Substitutos de um alimento, do mais parecido em calorias para o menos parecido.
 * kind: tipo da refeição (cafe | lanche | principal). Retorna { grupo, itens: [{ food, g, kcal, p, c, f }] }.
 */
export function equivalentes(food, g, { kind = 'leve', excluded = [] } = {}) {
  if (!food || !(g > 0)) return { grupo: null, itens: [] };
  let grupo = grupoDe(food.id, kind);
  let ids;
  if (grupo) ids = grupo.ids;
  else {
    const key = KEY_DO_GRUPO[food.grupo];
    if (!key) return { grupo: null, itens: [] };
    const base = grupoDe(FOODS.find((f) => f.grupo === food.grupo && grupoDe(f.id, kind))?.id, kind);
    grupo = base ? { ...base } : { id: food.grupo, nome: 'Mesmo grupo', key, ids: [] };
    ids = base ? base.ids : FOODS.filter((f) => f.grupo === food.grupo).map((f) => f.id);
  }
  // Alimentos cadastrados por ela entram no grupo pelo tipo.
  const proprios = FOODS.filter((f) => f.custom && f.grupo === food.grupo && KEY_DO_GRUPO[f.grupo]).map((f) => f.id);
  const ref = macrosOf(food, g);
  const itens = [...new Set([...ids, ...proprios])]
    .map((id) => FOOD_BY_ID[id])
    .filter((f) => valido(f, excluded) && f.id !== food.id)
    .map((f) => { const gg = gramasEquivalentes(food, g, f, grupo.key); return gg && porcaoReal(f, gg) ? { food: f, g: gg, ...macrosOf(f, gg) } : null; })
    .filter(Boolean)
    .sort((a, b) => Math.abs(a.kcal - ref.kcal) - Math.abs(b.kcal - ref.kcal));
  return { grupo, itens };
}

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Busca livre: qualquer alimento da tabela, na quantidade equivalente ao que sai. */
export function buscarEquivalente(food, g, q, { kind = 'leve', excluded = [], limite = 8 } = {}) {
  const termo = norm(q || '').trim();
  if (termo.length < 2 || !food) return [];
  const key = grupoDe(food.id, kind)?.key || KEY_DO_GRUPO[food.grupo] || 'kcal';
  return FOODS
    .filter((f) => valido(f, excluded) && f.id !== food.id && norm(f.nome).includes(termo))
    .slice(0, limite)
    .map((f) => { const gg = gramasEquivalentes(food, g, f, f.grupo === food.grupo ? key : 'kcal'); return gg && gg <= 800 ? { food: f, g: gg, ...macrosOf(f, gg) } : null; })
    .filter(Boolean);
}

/** Linhas da tabela de consulta: para cada grupo, a porção de referência e o que vale o mesmo. */
export function tabelaConsulta(porcao) {
  const out = [];
  for (const [tipo, grupos] of [['Café e lanches', GRUPOS_TROCA.leve], ['Almoço e jantar', GRUPOS_TROCA.principal], ['Qualquer refeição', GRUPOS_TROCA.todas]]) {
    for (const gr of grupos) {
      const ref = FOOD_BY_ID[gr.ref[0]];
      if (!ref) continue;
      const linhas = gr.ids.map((id) => FOOD_BY_ID[id]).filter((f) => f && f.id !== ref.id)
        .map((f) => { const gg = gramasEquivalentes(ref, gr.ref[1], f, gr.key); return gg && porcaoReal(f, gg) ? [f.nome, porcao(f, gg)] : null; })
        .filter(Boolean);
      out.push({ tipo, nome: gr.nome, ref: `${ref.nome}: ${porcao(ref, gr.ref[1])}`, key: gr.key, linhas });
    }
  }
  return out;
}
