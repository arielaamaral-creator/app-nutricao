// Monta o cardápio do dia a partir das metas e da rotina.
import { FOODS, FOOD_BY_ID } from './foods.js';
import { refeicaoComFoco } from './exames.js';
import { refeicaoDoPais } from './paises.js';

// Estrutura das refeições. share = fração das calorias do dia.
// tipo do slot: proteina, carb e gordura são ajustados para bater as metas;
// fixo usa uma porção padrão (fruta, feijão, salada).
export const MEALS = [
  {
    id: 'cafe', nome: 'Café da manhã', hora: '07:00', share: 0.2,
    slots: [
      { key: 'carb', tipo: 'carb', opcoes: ['paoFrances', 'paoIntegral', 'tapioca', 'cuscuz', 'aveia'] },
      { key: 'prot', tipo: 'proteina', opcoes: ['ovo', 'cottage', 'ovo', 'iogurte'] },
      { key: 'comp', tipo: 'complemento', opcoes: ['mucarela', 'requeijaoLight', 'manteiga', 'chia', 'pastaAmendoim'] },
      { key: 'fruta', tipo: 'fixo', opcoes: ['banana', 'mamao', 'morango', 'maca', 'abacaxi', 'kiwi'] },
    ],
    // Combinações que fazem sentido juntas (o rodízio escolhe uma por dia).
    combos: [
      { carb: 'paoFrances', prot: 'ovo', comp: 'requeijaoLight', fruta: 'mamao', _s: 'salgado' },
      { carb: 'tapioca', prot: 'ovo', comp: 'mucarela', fruta: 'morango', _s: 'salgado' },
      { carb: 'aveia', prot: 'iogurte', comp: 'chia', fruta: 'banana', _s: 'doce' },
      { carb: 'paoIntegral', prot: 'minas', fruta: 'abacaxi', _s: 'salgado' },
      { carb: 'cuscuz', prot: 'ovo', comp: 'mucarela', fruta: 'melao', _s: 'salgado' },
      { carb: 'paoIntegral', prot: 'ricota', comp: 'azeite', fruta: 'morango', _s: 'salgado' },
      { carb: 'tapioca', prot: 'minas', fruta: 'kiwi', _s: 'salgado' },
      { carb: 'granola', prot: 'iogurteGrego', fruta: 'mamao', _s: 'doce' },
      { carb: 'aveia', prot: 'whey', comp: 'pastaAmendoim', fruta: 'banana', _s: 'doce' },
    ],
  },
  {
    id: 'lancheManha', nome: 'Lanche da manhã', hora: '10:00', share: 0.1,
    slots: [
      { key: 'fruta', tipo: 'fixo', opcoes: ['maca', 'laranja', 'pera', 'manga', 'mexerica', 'goiaba'] },
      { key: 'prot', tipo: 'proteina', opcoes: ['iogurte', 'cottage', 'iogurte'] },
      { key: 'gord', tipo: 'gordura', opcoes: ['castanha', 'pastaAmendoim', 'caju', 'amendoa'] },
    ],
    combos: [
      { prot: 'iogurte', fruta: 'morango', gord: 'castanha', _s: 'doce' },
      { fruta: 'maca', gord: 'pastaAmendoim', _s: 'doce' },
      { prot: 'iogurteGrego', fruta: 'manga', _s: 'doce' },
      { fruta: 'mexerica', gord: 'caju', _s: 'doce' },
      { prot: 'iogurte', fruta: 'banana', gord: 'amendoa', _s: 'doce' },
      { fruta: 'pera', gord: 'castanha', _s: 'doce' },
      { prot: 'minas', fruta: 'uva', _s: 'salgado' },
      { prot: 'ovo', fruta: 'laranja', _s: 'salgado' },
    ],
  },
  {
    id: 'almoco', nome: 'Almoço', hora: '12:30', share: 0.3,
    slots: [
      { key: 'veg1', tipo: 'fixo', opcoes: ['salada'] },
      { key: 'veg2', tipo: 'fixo', opcoes: ['legumes'] },
      { key: 'leg', tipo: 'fixo', opcoes: ['feijaoCarioca', 'feijaoPreto', 'feijaoCarioca', 'lentilha'] },
      { key: 'prot', tipo: 'proteina', opcoes: ['frango', 'patinho', 'tilapia', 'carneMoida', 'frango', 'alcatra'] },
      { key: 'carb', tipo: 'carb', opcoes: ['arroz', 'arrozInt', 'batata', 'macarrao', 'arroz', 'mandioca'] },
      { key: 'gord', tipo: 'gordura', opcoes: ['azeite'] },
    ],
  },
  {
    id: 'lancheTarde', nome: 'Lanche da tarde', hora: '16:00', share: 0.15,
    slots: [
      { key: 'fruta', tipo: 'fixo', opcoes: ['banana', 'morango', 'mamao', 'uva', 'melao'] },
      { key: 'prot', tipo: 'proteina', opcoes: ['iogurte', 'whey', 'cottage', 'ovo'] },
      { key: 'carb', tipo: 'carb', opcoes: ['aveia', 'paoIntegral', 'tapioca'] },
      { key: 'comp', tipo: 'complemento', opcoes: ['chia', 'requeijaoLight', 'pastaAmendoim'] },
    ],
    combos: [
      { prot: 'iogurte', carb: 'aveia', comp: 'chia', fruta: 'morango', _s: 'doce' },
      { prot: 'ovo', carb: 'paoIntegral', comp: 'requeijaoLight', _s: 'salgado' },
      { prot: 'whey', carb: 'aveia', comp: 'pastaAmendoim', fruta: 'banana', _s: 'doce' },
      { prot: 'frango', carb: 'paoIntegral', comp: 'requeijaoLight', fruta: 'uva', _s: 'salgado' },
      { prot: 'minas', carb: 'tapioca', _s: 'salgado' },
      { prot: 'iogurteGrego', carb: 'granola', fruta: 'mamao', _s: 'doce' },
    ],
  },
  {
    id: 'jantar', nome: 'Jantar', hora: '19:30', share: 0.25,
    slots: [
      { key: 'veg1', tipo: 'fixo', opcoes: ['salada'] },
      { key: 'veg2', tipo: 'fixo', opcoes: ['legumes'] },
      { key: 'prot', tipo: 'proteina', opcoes: ['tilapia', 'frango', 'carneMoida', 'salmao', 'frango', 'merluza'] },
      { key: 'carb', tipo: 'carb', opcoes: ['batataDoce', 'arroz', 'mandioquinha', 'arrozInt', 'cuscuz', 'abobora', 'quinoa'] },
      { key: 'gord', tipo: 'gordura', opcoes: ['azeite', 'abacate'] },
    ],
  },
];

// Ultraprocessados (peito de peru, presunto, embutidos) NÃO entram sozinhos no cardápio nem nas sugestões:
// a base é comida de verdade. Eles só aparecem se a pessoa escolher (troca, "sempre usar", plano próprio).
export const ULTRAPROCESSADOS = ['peru'];

// Porções que fazem sentido na vida real (mínimo e máximo em gramas).
// Ninguém come 15 g de tapioca nem 300 g de iogurte num café.
const SANE = {
  paoFrances: [50, 100], paoIntegral: [50, 75], paoForma: [50, 75], tapioca: [40, 90], cuscuz: [80, 250], aveia: [30, 45], granola: [20, 40],
  ovo: [50, 150], clara: [66, 165], cottage: [30, 120], minas: [30, 60], ricota: [30, 90], peru: [30, 75], requeijaoLight: [15, 30],
  iogurte: [120, 200], iogurteGrego: [100, 170], iogurteProteico: [150, 250], whey: [30, 30], leite: [150, 300],
  castanha: [4, 12], pastaAmendoim: [15, 20], caju: [10, 25], amendoa: [10, 25], abacate: [30, 90], azeite: [0, 8],
  arroz: [50, 250], arrozInt: [50, 250], batata: [100, 350], macarrao: [80, 250], mandioca: [60, 200], batataDoce: [80, 300],
  mandioquinha: [80, 300], abobora: [80, 300], quinoa: [40, 200],
  paoSirio: [40, 80], wrap: [40, 80], torrada: [30, 60], biscoitoArroz: [20, 45], mucarela: [30, 60], leiteIntegral: [150, 300],
  inhame: [80, 250], milho: [80, 200], polenta: [100, 250], macarraoInt: [80, 220],
  tofu: [100, 200], atum: [60, 150], atumOleo: [60, 150], sardinha: [80, 160], camarao: [80, 200], figado: [80, 150], coxaFrango: [80, 200], lombo: [80, 180],
  frango: [80, 200], patinho: [80, 180], tilapia: [100, 220], carneMoida: [75, 175], alcatra: [80, 180], salmao: [80, 180], merluza: [100, 220],
};
function sane(food, g) {
  const r = SANE[food.id];
  if (!r || g <= 0) return g;
  const v = Math.min(r[1], Math.max(r[0], g));
  if (food.porUnidade) return Math.round(Math.max(food.unidade.g, Math.round(v / food.unidade.g) * food.unidade.g) * 10) / 10;
  // Porções pequenas (azeite, castanha, pasta de amendoim) não arredondam de 5 em 5 nem passam do máximo.
  if (r[1] <= 30) return Math.round(v);
  return Math.min(r[1], Math.round(v / 5) * 5) || v;
}

// Jantar em formato de lanche, para quem prefere comer mais leve à noite.
export const JANTAR_LANCHE = {
  id: 'jantar', nome: 'Jantar', hora: '19:30', share: 0.25, lanche: true,
  slots: [
    { key: 'prot', tipo: 'proteina', opcoes: ['ovo', 'frango', 'atum', 'minas'] },
    { key: 'carb', tipo: 'carb', opcoes: ['paoIntegral', 'tapioca', 'wrap', 'cuscuz'] },
    { key: 'comp', tipo: 'complemento', opcoes: ['mucarela', 'requeijaoLight'] },
    { key: 'veg1', tipo: 'fixo', opcoes: ['salada'] },
    { key: 'gord', tipo: 'gordura', opcoes: ['abacate', 'azeite'] },
  ],
  combos: [
    { prot: 'frango', carb: 'tapioca', comp: 'mucarela', veg1: 'salada', gord: 'azeite' },
    { prot: 'ovo', carb: 'paoIntegral', comp: 'requeijaoLight', veg1: 'salada', gord: 'azeite' },
    { prot: 'frango', carb: 'wrap', comp: 'requeijaoLight', veg1: 'salada', gord: 'azeite' },
    { prot: 'atum', carb: 'paoIntegral', comp: 'requeijaoLight', veg1: 'salada', gord: 'azeite' },
    { prot: 'ovo', carb: 'cuscuz', comp: 'mucarela', veg1: 'salada', gord: 'azeite' },
    { prot: 'minas', carb: 'tapioca', veg1: 'salada', gord: 'azeite' },
  ],
};

// Porção do complemento: 1 fatia de muçarela, 1 colher de requeijão, 1 colher de chá de manteiga...
const COMP_G = { mucarela: 30, requeijaoLight: 20, manteiga: 5, chia: 10, pastaAmendoim: 15, azeite: 4, abacate: 45, castanha: 8, amendoa: 10, caju: 10, nozes: 10, linhaca: 10 };
const FIXED_G = { fruta: null, vegetal: 100, leguminosa: 100 };
const SUB_KEY = { carb: 'c', leguminosa: 'kcal', proteina: 'p', laticinio: 'p', fruta: 'kcal', gordura: 'f' };

export function dayNumber(dateStr) {
  return Math.floor(new Date(dateStr + 'T12:00:00Z').getTime() / 86400000);
}

export function macrosOf(food, g) {
  const k = g / 100;
  return { kcal: food.kcal * k, p: food.p * k, c: food.c * k, f: food.f * k };
}

export function sumMacros(list) {
  return list.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }),
    { kcal: 0, p: 0, c: 0, f: 0 });
}

function roundPortion(food, g, min = 0) {
  if (food.porUnidade) {
    const units = Math.max(food.minUnidades || 1, Math.round(g / food.unidade.g));
    return Math.min(units, food.maxUnidades || 8) * food.unidade.g;
  }
  const step = food.unidade.g <= 5 ? food.unidade.g / 2 : 5;
  const r = Math.round(g / step) * step;
  return Math.max(min, Math.min(r, 400));
}

// Escolhe o alimento de um slot: troca feita pela usuária, senão rodízio diário.
export function pickFood(slot, dayNum, mealIdx, slotIdx, excluded = [], override, used = new Set()) {
  if (override && FOOD_BY_ID[override] && !excluded.includes(override)) return FOOD_BY_ID[override];
  const allowed = slot.opcoes.filter((id) => !excluded.includes(id));
  if (allowed.length) {
    // Não repete a mesma proteína/carboidrato do almoço no jantar, se der para evitar.
    const start = (dayNum + mealIdx * 3 + slotIdx) % allowed.length;
    for (let i = 0; i < allowed.length; i++) {
      const id = allowed[(start + i) % allowed.length];
      if (!used.has(id)) return FOOD_BY_ID[id];
    }
    return FOOD_BY_ID[allowed[start]];
  }
  const group = FOOD_BY_ID[slot.opcoes[0]].grupo;
  const alt = FOODS.find((f) => f.grupo === group && !excluded.includes(f.id));
  return alt || null;
}

// Segundo vegetal do prato: se o "legumes" foi tirado ou repetiria a salada, entra outro legume (ou nada).
const VEG_ALT = ['couveFlor', 'abobrinha', 'chuchu', 'brocolis', 'beterraba', 'vagem'];
export function dedupeVeg(meal, foodsBySlot, excluded = [], dn = 0) {
  const seen = new Set();
  for (const slot of meal.slots) {
    const f = foodsBySlot[slot.key];
    if (!f) continue;
    if (!seen.has(f.id)) { seen.add(f.id); continue; }
    if (f.grupo !== 'vegetal') { foodsBySlot[slot.key] = null; continue; }
    // Se ela tirou "legumes cozidos (brócolis, abobrinha, vagem)", esses três também não voltam.
    const tirouMix = excluded.includes('legumes') ? ['brocolis', 'abobrinha', 'vagem'] : [];
    const alt = VEG_ALT.filter((id) => FOOD_BY_ID[id] && !excluded.includes(id) && !tirouMix.includes(id) && !seen.has(id));
    foodsBySlot[slot.key] = alt.length ? FOOD_BY_ID[alt[dn % alt.length]] : null;
    if (foodsBySlot[slot.key]) seen.add(foodsBySlot[slot.key].id);
  }
  return foodsBySlot;
}

/** Combinação do dia para café e lanches (sem alimentos que ela tirou). */
// comp (a gordura que completa: muçarela, requeijão, chia...) é opcional: se ela tirou, a combinação vale sem ele.
const comboFoods = (c) => Object.entries(c).filter(([k]) => !k.startsWith('_') && k !== 'comp').map(([, id]) => id);
export function pickCombo(meal, dayNum, mealIdx = 0, excluded = [], used = new Set(), sabor = '') {
  let ok = (meal.combos || []).filter((c) => comboFoods(c).every((id) => FOOD_BY_ID[id] && !excluded.includes(id)));
  // Quem prefere doce ou salgado recebe mais dessas combinações (sem ficar só com uma).
  if (sabor) { const pref = ok.filter((c) => c._s === sabor); if (pref.length >= 2) ok = pref; }
  if (!ok.length) return null;
  // Prefere a combinação que repete menos o que já apareceu no dia (ovo e cuscuz no café e de novo no jantar, não).
  const start = (dayNum + mealIdx) % ok.length;
  let best = null, bestN = Infinity;
  for (let i = 0; i < ok.length; i++) {
    const c = ok[(start + i) % ok.length];
    const n = comboFoods(c).filter((id) => used.has(id)).length;
    if (n < bestN) { best = c; bestN = n; }
    if (!n) break;
  }
  return best;
}

/** Monta uma refeição que se aproxima da meta {p, c, f}. */
export function buildMeal(meal, target, foodsBySlot) {
  const rem = { ...target };
  const items = [];
  const add = (slot, food, g) => {
    if (!food || g <= 0) return;
    const m = macrosOf(food, g);
    rem.p -= m.p; rem.c -= m.c; rem.f -= m.f;
    items.push({ slot: slot.key, tipo: slot.tipo, food, g, ...m });
  };
  // Complemento (gordura que completa a refeição) entra numa porção pequena e fixa ANTES da proteína,
  // assim a proteína se ajusta à gordura que sobra (2 ovos + 1 fatia de muçarela, não 3 ovos secos).
  const order = ['fixo', 'complemento', 'proteina', 'carb', 'gordura'];
  for (const tipo of order) {
    for (const slot of meal.slots.filter((s) => s.tipo === tipo)) {
      const food = foodsBySlot[slot.key];
      if (!food) continue;
      let g;
      if (tipo === 'fixo') {
        g = FIXED_G[food.grupo] ?? food.unidade.g;
      } else if (tipo === 'complemento') {
        g = COMP_G[food.id] ?? food.unidade.g;
      } else if (tipo === 'proteina') {
        // Limita pela gordura da refeição, para fontes gordurosas (queijo, ovo) não estourarem a meta.
        let raw = Math.min(300, rem.p / (food.p / 100));
        if (food.f > 0) raw = Math.min(raw, Math.max(rem.f, 0) / (food.f / 100) + food.unidade.g * 0.5);
        g = sane(food, roundPortion(food, raw, 20));
      } else if (tipo === 'carb') {
        // Carboidrato da combinação entra sempre, no mínimo uma porção de verdade.
        g = sane(food, roundPortion(food, Math.max(rem.c, 0) / (food.c / 100), 10));
      } else {
        g = rem.f > 0 ? sane(food, roundPortion(food, rem.f / (food.f / 100), 0)) : 0;
      }
      add(slot, food, g);
    }
  }
  const order2 = Object.fromEntries(meal.slots.map((s, i) => [s.key, i]));
  items.sort((a, b) => order2[a.slot] - order2[b.slot]);
  return { items, total: sumMacros(items) };
}

/** Refeição feita de uma receita: porções (de meia em meia) para chegar perto das calorias da meta. */
export function buildRecipeMeal(recipe, target) {
  const kcalTarget = target.p * 4 + target.c * 4 + target.f * 9;
  const portionKcal = recipe.kcal * recipe.unidade.g / 100;
  const portions = Math.min(4, Math.max(0.5, Math.round((kcalTarget / portionKcal) * 2) / 2));
  const g = portions * recipe.unidade.g;
  const item = { slot: 'receita', tipo: 'receita', food: recipe, g, porcoes: portions, ...macrosOf(recipe, g) };
  return { items: [item], total: sumMacros([item]), receita: true };
}

// Famílias de alimento: se a receita já leva, o app não coloca de novo do lado (receita de iogurte + pote de iogurte).
const FAMILIA = [
  [/^iogurte/, /iogurte|overnight/],
  [/^leite/, /\bleite\b(?! de coco)|vitamina|smoothie|shake|mingau/],
  [/^ovo$|^clara$/, /\bovos?\b|clara|omelete|fritada|crepioca|ovo mexido/],
  [/^minas$|^cottage$|^ricota$|^mucarela$|^requeijao/, /queijo|cottage|ricota|mucarela|mussarela|requeijao/],
  [/^whey$|^albumina$/, /whey|proteico|proteina em po|albumina/],
  [/^salada$|^alface$|^tomate$|^pepino$|^repolho$|^couve$/, /\bsalada\b/],
  [/^feijao/, /feij[aã]o|feijoada/],
];
// Receita que leva um alimento que ela tirou (abacate, atum, berinjela...) não é sugerida.
const NOME_BASE = (nome) => norm(nome).replace(/\s*\(.*$/, '').replace(/ (em|cozid[oa]s?|grelhad[oa]|assad[oa]|fatiad[oa]|natural|desnatad[oa]|drenad[oa]|refogad[oa]|sem acucar|crua?|seco)\b.*$/, '').trim();
const _nomesCache = new Map();
export function levaExcluido(recipe, excluded = []) {
  if (!excluded.length) return false;
  const key = excluded.join(',');
  let nomes = _nomesCache.get(key);
  if (!nomes) {
    nomes = excluded.map((id) => FOOD_BY_ID[id]).filter((f) => f && !f.receita).map((f) => NOME_BASE(f.nome)).filter((n) => n.length >= 4);
    _nomesCache.clear(); _nomesCache.set(key, nomes);
  }
  const txt = norm(recipe.nome);
  return nomes.some((n) => new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(txt));
}

function jaNaReceita(food, rxTxt, recipe) {
  const id = food.id;
  for (const [ids, rx] of FAMILIA) if (ids.test(id) && rx.test(rxTxt)) return true;
  // Salada como receita: não vai outra salada crua junto.
  if (food.grupo === 'vegetal' && /^salada|^alface/.test(id) && recipe.categoria === 'salada') return true;
  return false;
}

// ---------- Receita como parte de uma refeição de verdade ----------
// Ninguém almoça só almôndega: a receita é um guia. O app entende o papel do prato
// (prato completo, prato de proteína, acompanhamento) e monta o resto da refeição em volta,
// com a porção da receita ajustada à meta.
const RX = {
  // Formatos que já são uma refeição inteira (vêm com massa, pão, massa de torta...).
  unico: /lasanha|escondidinho|torta|pizza|hamb|burg|big mac|mac chicken|sanduiche|sandes|lanche|burrito|wrap|taco|panqueca|crepioca|canelone|calzone|pastel|quiche|empada|esfiha|sopa|caldo|canja|creme de|risoto|yakisoba|poke|marmit|bowl|cachorro|nhoque|feijoada|baiao|galinhada|paella|mexidinho|almoco|jantar|prato feito|omelete|fritada|tapioca|cuscuz/,
  // Base de carboidrato dentro do prato.
  carbo: /arroz|batata|pure|mandioc|aipim|macaxeira|macarr|espaguete(?! de (abobrinha|legumes|pupunha|cenoura))|massa(?! de)|penne|talharim|fusilli|nhoque|quinoa|cuscuz|polenta|feij[aã]o|grao.de.bico|lentilha|ervilha|inhame|mandioquinha|baroa|milho|com pao|no pao|pao de/,
  legume: /abobrinha|berinjela|brocolis|couve|legume|vagem|abobora|cabotia|chuchu|espinafre|repolho|cenoura|pimentao|quiabo|jilo|aspargo|cogumelo|champignon|salada|tomate|palmito|maxixe/,
  massa: /molho de tomate|ao sugo|sugo|bolonhesa|ragu|almondega|parmegian|pomodoro|ao pesto|alho e oleo|carbonara|calabresa|camarao ao alho/,
  peixe: /peixe|tilapia|salmao|merluza|pescada|atum|sardinha|bacalhau|camarao|moqueca|frutos do mar/,
  cremoso: /estrogonofe|strogonoff|fricasse|cremos|ao molho branco|ao creme|curry|xadrez|picadinho|panela|ensopad|guisad|cozid/,
  doce: /bolo|muffin|cookie|biscoito|brownie|banana|chocolate|cacau|aveia|mingau|overnight|vitamina|smoothie|shake|iogurte|granola|pudim|mousse|sorvete|morango|maca|frutas|doce|mel\\b|canela|brigadeiro|panqueca de banana|waffle|cuca|torta doce|pao de mel|beijinho|gelatina|creme de leite ninho|nutella|coco/,
};

/** Papel da receita na refeição: unico (prato completo), proteina, carbo (acompanhamento), legume. */
export function recipeRole(food) {
  const nm = norm(food.nome);
  const k = food.kcal || 1;
  const pPct = (food.p * 4) / k, cPct = (food.c * 4) / k;
  if (food.categoria === 'cafe' || food.categoria === 'sobremesa' || food.categoria === 'bebida' || food.categoria === 'petisco') {
    return RX.doce.test(nm.replace(/batata.doce/g, '')) || food.categoria === 'sobremesa' || food.categoria === 'bebida' ? 'doce' : 'salgado';
  }
  if (food.categoria === 'salada') return pPct >= 0.25 ? 'proteina' : 'legume';
  if (pPct < 0.15) return cPct >= 0.4 && !RX.legume.test(nm) ? 'carbo' : (RX.carbo.test(nm) ? 'carbo' : 'legume');
  if (RX.unico.test(nm)) return 'unico';
  // Carboidrato no nome, ou o carboidrato pesa no prato (arroz e batata nos ingredientes).
  if (RX.carbo.test(nm) && cPct >= 0.2) return 'unico';
  if (cPct >= 0.35 && RX.carbo.test(food.ingr || '')) return 'unico';
  return 'proteina';
}

const half = (x) => Math.round(x * 2) / 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const okFood = (id, excluded) => FOOD_BY_ID[id] && !excluded.includes(id) ? FOOD_BY_ID[id] : null;
const firstOk = (ids, excluded, dn = 0) => { const l = ids.filter((id) => okFood(id, excluded)); return l.length ? FOOD_BY_ID[l[dn % l.length]] : null; };

/** Carboidrato que combina com o prato (almôndega com macarrão, estrogonofe com arroz...). */
function pairCarb(recipe, meal, excluded, dn) {
  const nm = norm(recipe.nome);
  // "Espaguete de abobrinha" já é a massa do prato: acompanha arroz, não macarrão.
  if (RX.massa.test(nm) && !/espaguete de|talharim de|massa de legume/.test(nm)) return firstOk(['macarrao', 'macarraoInt', 'arroz'], excluded, dn);
  if (RX.peixe.test(nm)) return firstOk(/moqueca|ensopad|curry/.test(nm) ? ['arroz'] : ['arroz', 'batata', 'mandioquinha'], excluded, dn);
  if (RX.cremoso.test(nm)) return firstOk(['arroz', 'arroz', 'mandioca', 'batata'], excluded, dn);
  const opts = meal?.slots?.find((s) => s.key === 'carb')?.opcoes || ['arroz', 'arrozInt', 'batata', 'batataDoce'];
  return firstOk(opts, excluded, dn) || firstOk(['arroz'], excluded);
}

/**
 * Refeição montada em volta de uma receita.
 * opts: { foodsBySlot, overridden: Set de slots trocados pela pessoa, excluded, dn }
 * Devolve { items, total, receita: true, papel, porcoes } — a receita é sempre o 1º item.
 */
export function buildRecipeCombo(meal, recipe, target, opts = {}) {
  const excluded = opts.excluded || [];
  const dn = opts.dn || 0;
  const fbs = opts.foodsBySlot || {};
  const over = opts.overridden || new Set();
  const kind = meal.lanche ? 'lanche' : mealKind(meal);
  const role = recipeRole(recipe);
  const kcalT = target.p * 4 + target.c * 4 + target.f * 9;
  const rk = recipe.kcal * recipe.unidade.g / 100;
  const rp = recipe.p * recipe.unidade.g / 100;
  const items = [];
  const rem = { ...target, kcal: kcalT };
  const rxTxt = norm(recipe.nome + ' ' + (recipe.ingr || ''));
  const add = (slot, tipo, food, g, extra = {}) => {
    if (!food || !(g > 0)) return null;
    // Nada repetido no prato: o mesmo alimento duas vezes, ou um item que a receita já tem (salada com salada de...).
    if (tipo !== 'receita' && (items.some((x) => x.food.id === food.id) || jaNaReceita(food, rxTxt, recipe))) return null;
    const m = macrosOf(food, g);
    rem.p -= m.p; rem.c -= m.c; rem.f -= m.f; rem.kcal -= m.kcal;
    const it = { slot, tipo, food, g, ...m, ...extra };
    items.push(it);
    return it;
  };
  const slotFood = (key, fallback) => (over.has(key) && fbs[key]) || fallback;
  const vegFood = (key, id) => slotFood(key, (fbs[key]?.grupo === 'vegetal' && fbs[key]) || okFood(id, excluded));
  let porcoes;

  if (kind === 'principal') {
    const nm = norm(recipe.nome);
    const temLegume = RX.legume.test(nm);
    if (role === 'unico') {
      // Prato completo: a receita é o prato; vai uma salada do lado.
      const salada = vegFood('veg1', 'salada');
      const sk = salada ? macrosOf(salada, 100).kcal : 0;
      porcoes = clamp(half((kcalT - sk) / rk), 0.5, 2.5);
      add('receita', 'receita', recipe, porcoes * recipe.unidade.g, { porcoes, papel: role });
      add('veg1', 'fixo', salada, 100);
    } else if (role === 'proteina') {
      // Prato de proteína: porção que cobre a proteína da refeição, com arroz/massa, feijão e salada.
      const pAlvo = target.p * 0.85;
      porcoes = clamp(half(pAlvo / Math.max(rp, 1)), 0.5, 2);
      while (porcoes > 0.5 && porcoes * rk > kcalT * 0.8) porcoes -= 0.5;
      add('receita', 'receita', recipe, porcoes * recipe.unidade.g, { porcoes, papel: role });
      const carb = slotFood('carb', pairCarb(recipe, meal, excluded, dn));
      const massa = carb && /macarr/.test(carb.id);
      if (meal.id === 'almoco' && !massa && !RX.peixe.test(nm)) add('leg', 'fixo', slotFood('leg', fbs.leg?.grupo === 'leguminosa' ? fbs.leg : okFood('feijaoCarioca', excluded)), 100);
      add('veg1', 'fixo', vegFood('veg1', 'salada'), 100);
      if (!temLegume) add('veg2', 'fixo', vegFood('veg2', 'legumes'), 100);
      if (carb) add('carb', 'carb', carb, sane(carb, roundPortion(carb, Math.max(rem.c, 0) / (carb.c / 100), 10)));
    } else {
      // Acompanhamento: entra no lugar do carboidrato (purê, arroz temperado) ou dos legumes.
      porcoes = role === 'carbo'
        ? clamp(half((target.c * 0.75) / Math.max(recipe.c * recipe.unidade.g / 100, 1)), 0.5, 2)
        : 1;
      add('receita', 'receita', recipe, porcoes * recipe.unidade.g, { porcoes, papel: role });
      const prot = slotFood('prot', fbs.prot || firstOk(['frango', 'patinho', 'tilapia'], excluded, dn));
      if (prot) add('prot', 'proteina', prot, sane(prot, roundPortion(prot, Math.max(rem.p, 0) / (prot.p / 100), 20)));
      if (meal.id === 'almoco') add('leg', 'fixo', slotFood('leg', fbs.leg?.grupo === 'leguminosa' ? fbs.leg : okFood('feijaoCarioca', excluded)), 100);
      if (role === 'carbo') {
        add('veg1', 'fixo', vegFood('veg1', 'salada'), 100);
        add('veg2', 'fixo', vegFood('veg2', 'legumes'), 100);
      } else {
        const carb = slotFood('carb', fbs.carb?.grupo === 'carb' ? fbs.carb : okFood('arroz', excluded));
        if (carb) add('carb', 'carb', carb, sane(carb, roundPortion(carb, Math.max(rem.c, 0) / (carb.c / 100), 10)));
      }
    }
    // Um fio de azeite se ainda sobra gordura na meta.
    const azeite = okFood('azeite', excluded);
    if (azeite && rem.f > 3) add('gord', 'gordura', azeite, sane(azeite, roundPortion(azeite, rem.f, 0)));
  } else {
    // Café e lanches: a receita é a base; completa com proteína ou fruta se ainda faltar.
    const doce = role === 'doce';
    porcoes = clamp(half((kcalT * 0.8) / rk), 0.5, 2);
    if (porcoes * rk > kcalT * 1.2 && porcoes > 0.5) porcoes -= 0.5;
    add('receita', 'receita', recipe, porcoes * recipe.unidade.g, { porcoes, papel: role });
    if (rem.p >= 8 && rem.kcal >= 60) {
      const cands = (doce ? ['iogurteGrego', 'iogurte', 'iogurteProteico'] : ['ovo', 'minas', 'cottage', 'ricota'])
        .filter((id) => okFood(id, excluded) && !jaNaReceita(FOOD_BY_ID[id], rxTxt, recipe));
      const pick = over.has('prot') && fbs.prot && !jaNaReceita(fbs.prot, rxTxt, recipe) ? fbs.prot : firstOk(cands, excluded, dn);
      const prot = pick;
      if (prot) add('prot', prot.grupo === 'proteina' ? 'proteina' : 'proteina', prot, sane(prot, roundPortion(prot, rem.p / (prot.p / 100), 20)));
    }
    if (rem.kcal >= 50) {
      const fruta = slotFood('fruta', fbs.fruta?.grupo === 'fruta' ? fbs.fruta : firstOk(['banana', 'morango', 'mamao', 'maca'], excluded, dn));
      const temFruta = /banana|maca|morango|frutas|mamao|abacaxi|manga|uva|pera|laranja|limao|coco|acai|goiaba|kiwi|melao|melancia|ameixa|maracuja/.test(norm(recipe.nome));
      if (fruta && !temFruta) add('fruta', 'fixo', fruta, fruta.unidade.g);
    }
    // Sem nada que complete (a receita já tem fruta, proteína ok): meia porção a mais, se couber.
    if (items.length === 1 && porcoes < 2 && Math.abs(kcalT - (porcoes + 0.5) * rk) < Math.abs(kcalT - porcoes * rk)) {
      porcoes += 0.5;
      items.length = 0;
      add('receita', 'receita', recipe, porcoes * recipe.unidade.g, { porcoes, papel: role });
    }
  }
  return { items, total: sumMacros(items), receita: true, papel: role, porcoes };
}

const PAPEL_TXT = { unico: 'prato completo', proteina: 'prato principal', carbo: 'acompanhamento', legume: 'acompanhamento', doce: '', salgado: '' };
/** Texto curto do que acompanha a receita: "com arroz, feijão e salada". */
export function comboResumo(combo) {
  const nomes = combo.items.slice(1).map((it) => {
    const n = norm(it.food.nome);
    if (it.food.id === 'azeite') return null;
    if (it.food.grupo === 'vegetal') return /salada|alface|folha/.test(n) ? 'salada' : 'legumes';
    return it.food.nome.replace(/\s*\(.*?\)/, '').replace(/ (cozid[oa]|natural|desnatado|prata)$/i, '').replace(/ branco$/i, '').toLowerCase();
  }).filter(Boolean);
  const u = [...new Set(nomes)];
  if (!u.length) return '';
  return 'com ' + (u.length > 1 ? u.slice(0, -1).join(', ') + ' e ' + u[u.length - 1] : u[0]);
}
export { PAPEL_TXT };

// ---------- Receitas dos livros no cardápio automático ----------
// Em quais refeições entra receita do livro: café e lanches usam receitas de café; almoço e jantar, pratos principais.
const RECIPE_CATS = { cafe: ['cafe'], lancheManha: ['cafe'], lancheTarde: ['cafe'], almoco: ['principal'], jantar: ['principal'] };
const hash = (n) => { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; return (x * 2246822519) >>> 0; };

/** Ordem estável do dia para tentar colocar receitas: alterna refeição principal e café/lanche. */
export function autoRecipeOrder(mealsOn, dn) {
  if (!FOODS.some((f) => f.livro)) return [];
  const main = mealsOn.filter((m) => RECIPE_CATS[m.id]?.[0] === 'principal');
  const light = mealsOn.filter((m) => RECIPE_CATS[m.id]?.[0] === 'cafe');
  return dn % 2 ? [...rot(main, dn), ...rot(light, dn)] : [...rot(light, dn), ...rot(main, dn)];
}
const rot = (arr, dn) => arr.map((_, i) => arr[(i + Math.floor(dn / 2)) % arr.length]);

/** Receita do livro que cabe na refeição (1 a 2 porções), sem repetir de um dia para o outro. */
export function autoRecipe(meal, target, dn, excluded = []) {
  const cats = RECIPE_CATS[meal.id] || [];
  const kcalTarget = target.p * 4 + target.c * 4 + target.f * 9;
  if (!(kcalTarget > 0)) return null;
  const cands = FOODS.filter((f) => {
    if (!f.livro || !cats.includes(f.categoria) || excluded.includes(f.id) || levaExcluido(f, excluded)) return false;
    const k = f.kcal * f.unidade.g / 100;
    if (!(k > 0)) return false;
    if (cats[0] !== 'principal') return k >= kcalTarget * 0.35 && k <= kcalTarget * 1.1;
    // Almoço e jantar: prato de proteína (o app completa com arroz, feijão e salada) ou prato completo que caiba.
    const role = recipeRole(f);
    if ((f.p * f.unidade.g / 100) * 4 / k < 0.2) return false;
    if (role === 'proteina') return f.p * f.unidade.g / 100 >= 12;
    return role === 'unico' && k >= kcalTarget * 0.35 && k <= kcalTarget * 1.15;
  }).sort((a, b) => a.id.localeCompare(b.id));
  if (!cands.length) return null;
  return cands[hash(dn * 7 + MEALS.findIndex((m) => m.id === meal.id)) % cands.length];
}

/** Lista de substituições equivalentes para um item. */
// Trocas só dentro do mesmo "papel" no prato: pão por pão, recheio por recheio, carne por carne.
// Assim a refeição continua fazendo sentido depois da troca (tapioca não vira arroz).
const SUB_CLASSES = {
  leve: [
    ['paoFrances', 'paoIntegral', 'paoForma', 'paoSirio', 'wrap', 'torrada', 'tapioca', 'cuscuz', 'biscoitoArroz'],
    ['aveia', 'granola', 'flocosMilho'],
    ['ovo', 'clara', 'minas', 'ricota', 'cottage', 'peru', 'requeijaoLight', 'mucarela'],
    ['iogurte', 'iogurteGrego', 'iogurteProteico', 'whey', 'leite', 'leiteIntegral'],
    ['castanha', 'caju', 'amendoa', 'nozes', 'amendoim', 'pastaAmendoim'],
  ],
  principal: [
    ['arroz', 'arrozInt', 'batata', 'batataDoce', 'macarrao', 'macarraoInt', 'mandioca', 'mandioquinha', 'abobora', 'inhame', 'quinoa', 'cuscuz', 'polenta', 'milho'],
    ['frango', 'coxaFrango', 'patinho', 'carneMoida', 'alcatra', 'lombo', 'tilapia', 'merluza', 'salmao', 'sardinha', 'atum', 'atumOleo', 'camarao', 'figado', 'tofu', 'ovo'],
    ['azeite', 'abacate'],
  ],
};

export function substitutes(item, excluded = [], meal = null) {
  // Vegetais trocam pela mesma quantidade.
  if (item.food.grupo === 'vegetal') {
    return FOODS.filter((f) => f.grupo === 'vegetal' && f.id !== item.food.id && !excluded.includes(f.id))
      .map((f) => ({ food: f, g: item.g }));
  }
  const key = SUB_KEY[item.food.grupo];
  if (!key) return [];
  const kind = meal ? (mealKind(meal) === 'principal' ? 'principal' : 'leve') : null;
  const lists = kind ? [...SUB_CLASSES[kind], ...SUB_CLASSES[kind === 'principal' ? 'leve' : 'principal']] : [...SUB_CLASSES.leve, ...SUB_CLASSES.principal];
  const cls = lists.find((l) => l.includes(item.food.id));
  const ok = (f) => cls ? cls.includes(f.id) : (f.grupo === item.food.grupo && !Object.values(SUB_CLASSES).flat(2).includes(f.id));
  const ref = item.food[key] * item.g;
  return FOODS
    .filter((f) => ok(f) && f.id !== item.food.id && !excluded.includes(f.id) && f[key] > 0)
    .map((f) => ({ food: f, g: sane(f, roundPortion(f, ref / f[key], 5)) }))
    .filter((s) => s.g <= 400);
}

function plural(name) {
  const words = name.split(' ');
  return words.map((w, i) => {
    if (w === 'de' || words[i - 1] === 'de' || w.startsWith('(')) return w;
    if (w.endsWith('s')) return w;
    if (w.endsWith('r')) return w + 'es';
    return w + 's';
  }).join(' ');
}

export function portionLabel(food, g) {
  const u = food.unidade;
  if (food.receita) {
    const n = Math.round((g / u.g) * 2) / 2;
    return `${String(n).replace('.', ',')} ${n > 1 ? 'porções' : 'porção'}${food.livro ? '' : ` (${Math.round(g)} g)`}`;
  }
  if (food.porUnidade) {
    const n = Math.round(g / u.g);
    return `${n} ${n > 1 ? plural(u.nome) : u.nome} (${Math.round(g)} g)`;
  }
  const n = Math.round((g / u.g) * 2) / 2;
  const unit = u.nome.includes('(ml)') ? 'ml' : 'g';
  const nStr = String(n).replace('.', ',');
  const uname = u.nome.replace(' (ml)', '');
  return `${Math.round(g)} ${unit} (≈ ${nStr} ${n > 1 ? plural(uname) : uname})`;
}

/**
 * Plano do dia.
 * targets: metas do dia {kcal, p, c, f}
 * day: { date, meals: { [id]: { status, eaten, outKcal } }, overrides: { 'meal.slot': foodId } }
 * Refeições feitas ou fora de casa contam o que foi comido; o que falta é
 * redistribuído entre as refeições ainda pendentes.
 */
// prefs (combinado com o nutri de bolso): off = refeições que a pessoa não faz;
// fixos = { 'cafe.prot': 'ovo' } alimento preferido de um componente.
// Docinho do modo conforto: chocolate ao leite (se ela tirou, vai o 70%).
const chocDoce = (excluded) => ['chocolateLeite', 'chocolate70'].map((id) => FOOD_BY_ID[id]).find((f) => f && !excluded.includes(f.id)) || null;
const CONFORTO_CARB = ['macarrao', 'mandioquinha', 'batata', 'polenta', 'batataDoce'];

export function planDay(targets, day, excludedUser = [], prefs = {}) {
  const dn = dayNumber(day.date);
  // País onde mora (js/paises.js): o que é difícil de achar lá fica fora do que o app escolhe sozinho.
  // A escolha dela (troca do dia, "sempre usar", receita escolhida) continua valendo.
  const excluded = prefs.pais?.raros?.length ? [...new Set([...excludedUser, ...prefs.pais.raros])] : excludedUser;
  const meals = day.meals || {};
  // Refeições que ela escolheu não fazer ficam fora (com caneta também: a escolha dela vale).
  // Com caneta, as principais ficam um pouco menores (pouco volume de cada vez).
  const off = new Set((prefs.off || []).filter((id) => !meals[id]));
  const fixos = prefs.fixos || {};
  const SHARE_CANETA = { cafe: 0.2, lancheManha: 0.15, almoco: 0.25, lancheTarde: 0.17, jantar: 0.23 };
  const MEALS_ON = MEALS.filter((m) => !off.has(m.id)).map((m) => (m.id === 'jantar' && prefs.jantarLanche ? JANTAR_LANCHE : m))
    .map((m) => (prefs.caneta && SHARE_CANETA[m.id] ? { ...m, share: SHARE_CANETA[m.id] } : m))
    .map((m) => (prefs.pais ? refeicaoDoPais(m, prefs.pais) : m))
    // Exame de sangue: mais alimentos que ajudam no que está baixo/alto (js/exames.js).
    .map((m) => (prefs.foco ? refeicaoComFoco(m, prefs.foco, dn) : m));
  const focoFav = new Set(prefs.foco?.favorecer || []);
  let consumed = { kcal: 0, p: 0, c: 0, f: 0 };
  let pendingShare = 0;
  for (const m of MEALS_ON) {
    const st = meals[m.id];
    if (st?.status === 'feita' || st?.status === 'fora') consumed = sumMacros([consumed, st.eaten]);
    else if (st?.status !== 'pulada') pendingShare += m.share;
  }
  // Lançamentos fora do plano (comida extra, bebida) também contam.
  for (const x of day.extras || []) consumed = sumMacros([consumed, x]);
  const remaining = {
    kcal: targets.kcal - consumed.kcal,
    p: Math.max(0, targets.p - consumed.p),
    c: Math.max(0, targets.c - consumed.c),
    f: Math.max(0, targets.f - consumed.f),
  };

  // Minha casa: pratos que a casa toda come (prefs.casa[refeição] = { slots, receita }). Cada pessoa come a porção
  // da própria meta. Escolher outra receita só para si (day.receitas) tira a refeição da casa para ela.
  const casaDe = (meal) => {
    const cm = prefs.casa?.[meal.id];
    if (!cm || meal.lanche || day.receitas?.[meal.id] !== undefined) return null;
    const ids = [...Object.values(cm.slots || {}), ...(cm.receita ? [cm.receita] : [])];
    return ids.every((id) => FOOD_BY_ID[id] && !excludedUser.includes(id)) ? cm : null;
  };
  // Receitas dos livros que o próprio app coloca no cardápio.
  const auto = {};
  const order = autoRecipeOrder(MEALS_ON, dn);
  let want = Math.max(0, Math.min(3, Number(prefs.receitasPorDia ?? 1) || 0));
  for (const meal of order) {
    if (!want) break;
    const st = meals[meal.id];
    if (st && st.status !== 'pendente') { want--; continue; }
    if (day.receitas?.[meal.id] !== undefined) { want--; continue; }
    if (casaDe(meal)) continue;
    const k = pendingShare > 0 ? meal.share / pendingShare : 0;
    const r = autoRecipe(meal, { p: remaining.p * k, c: remaining.c * k, f: remaining.f * k }, dn, excluded);
    if (r) { auto[meal.id] = r; want--; }
  }

  // Suplementos combinados: entram na refeição escolhida e saem da meta dela.
  const supl = {};
  const ids = new Set(MEALS_ON.map((m) => m.id));
  for (const [ref, l] of Object.entries(prefs.suplementos || {})) { const k = ids.has(ref) ? ref : (ids.has('almoco') ? 'almoco' : MEALS_ON[0]?.id); if (k) (supl[k] ||= []).push(...l); }
  // Combinados com o nutri ("um chocolatinho no almoço"): entram na refeição e saem da meta dela.
  const adic = {};
  for (const [ref, l] of Object.entries(adicoesDoDia(day, prefs))) if (ids.has(ref)) (adic[ref] ||= []).push(...l);
  const suplWhey = Object.values(supl).some((l) => l.some((x) => x.foodId === 'whey'));
  const lancheDoce = (MEALS_ON.find((m) => m.id === 'lancheTarde') || MEALS_ON.find((m) => m.id === 'lancheManha'))?.id;
  const used = new Set();
  // O que café e lanches não conseguem cobrir (porções reais têm limite) passa para o almoço/jantar seguinte.
  let carry = { p: 0, c: 0, f: 0 };
  const result = MEALS_ON.map((meal) => {
    const mi = MEALS.findIndex((m) => m.id === meal.id);
    const st = meals[meal.id] || { status: 'pendente' };
    const foodsBySlot = {};
    const cm = casaDe(meal);
    const combo = cm ? null : pickCombo(meal, dn, mi, suplWhey ? [...excluded, 'whey'] : excluded, used, meal.id === 'cafe' || meal.id.startsWith('lanche') ? prefs.sabor : '');
    if (cm) {
      // Prato da casa: os mesmos alimentos de todo mundo; uma troca feita só por ela (tabela de substituição) vale por cima.
      for (const slot of meal.slots) {
        const o = day.overrides?.[`${meal.id}.${slot.key}`];
        const id = o && FOOD_BY_ID[o] && !excludedUser.includes(o) ? o : cm.slots?.[slot.key];
        foodsBySlot[slot.key] = id ? FOOD_BY_ID[id] : null;
      }
    } else meal.slots.forEach((slot, si) => {
      const key = `${meal.id}.${slot.key}`;
      const over = day.overrides?.[key] || fixos[key];
      if (combo && !over) foodsBySlot[slot.key] = combo[slot.key] && !excluded.includes(combo[slot.key]) ? FOOD_BY_ID[combo[slot.key]] : null;
      else {
        // Semana do preparo: almoço e jantar ficam nas bases que serão cozidas de uma vez.
        const lote = prefs.lote && !meal.lanche && mealKind(meal) === 'principal' ? (prefs.lote[slot.key] || []).filter((id) => FOOD_BY_ID[id] && !excluded.includes(id)) : [];
        foodsBySlot[slot.key] = over && FOOD_BY_ID[over] && !excludedUser.includes(over) ? FOOD_BY_ID[over]
          : pickFood(lote.length ? { ...slot, opcoes: lote } : slot, dn, mi, si, excluded);
      }
      // Fase do ciclo pedindo conforto: jantar com carboidrato mais "abraço" (massa, purê, polenta).
      if (prefs.conforto && meal.id === 'jantar' && !meal.lanche && slot.key === 'carb' && !over) {
        const c = CONFORTO_CARB.filter((id) => FOOD_BY_ID[id] && !excluded.includes(id));
        if (c.length) foodsBySlot.carb = FOOD_BY_ID[c[dn % c.length]];
      }
    });
    dedupeVeg(meal, foodsBySlot, excluded, dn);
    for (const f of Object.values(foodsBySlot)) if (f && ['proteina', 'carb', 'fruta', 'laticinio'].includes(f.grupo)) used.add(f.id);
    if (st.status === 'feita' || st.status === 'fora' || st.status === 'pulada') {
      return { meal, status: st.status, eaten: st.eaten, plan: st.plan || null, outKcal: st.outKcal };
    }
    const k = pendingShare > 0 ? meal.share / pendingShare : 0;
    const main = mealKind(meal) === 'principal';
    const base = { p: remaining.p * k, c: remaining.c * k, f: remaining.f * k };
    const target = main ? { p: Math.max(0, base.p + carry.p), c: Math.max(0, base.c + carry.c), f: Math.max(0, base.f + carry.f) } : base;
    const chosen = day.receitas?.[meal.id];
    const recipe = cm ? (cm.receita ? FOOD_BY_ID[cm.receita] : null) : chosen === undefined ? auto[meal.id] : FOOD_BY_ID[chosen];
    // Fase do ciclo pedindo doce: um docinho de verdade no lanche da tarde, já descontado da meta.
    const doce = !recipe && prefs.conforto && meal.id === lancheDoce && chocDoce(excluded)
      ? { slot: 'doce', tipo: 'fixo', food: chocDoce(excluded), g: 20, ...macrosOf(chocDoce(excluded), 20) } : null;
    const extras = [...(doce ? [doce] : []), ...(supl[meal.id] || []).filter((x) => FOOD_BY_ID[x.foodId]).map((x) => ({ slot: 'supl_' + x.foodId, tipo: 'fixo', suplemento: true, food: FOOD_BY_ID[x.foodId], g: x.g, ...macrosOf(FOOD_BY_ID[x.foodId], x.g) })),
      ...(adic[meal.id] || []).filter((x) => FOOD_BY_ID[x.foodId] && x.g > 0).map((x) => ({ slot: 'add_' + x.foodId, tipo: 'fixo', adicao: true, food: FOOD_BY_ID[x.foodId], g: x.g, ...macrosOf(FOOD_BY_ID[x.foodId], x.g) }))];
    const ext = sumMacros(extras);
    const tgt = extras.length ? { p: Math.max(0, target.p - ext.p), c: Math.max(0, target.c - ext.c), f: Math.max(0, target.f - ext.f) } : target;
    const overridden = new Set(meal.slots.map((s) => s.key).filter((k) => day.overrides?.[`${meal.id}.${k}`] || (cm ? cm.slots?.[k] : fixos[`${meal.id}.${k}`])));
    const built = recipe
      ? buildRecipeCombo(meal, recipe, extras.some((x) => x.suplemento || x.adicao) ? tgt : target, { foodsBySlot, overridden, excluded, dn })
      : buildMeal(meal, tgt, foodsBySlot);
    const addIt = recipe ? extras.filter((x) => x.suplemento || x.adicao) : extras;
    if (addIt.length) { built.items.push(...addIt); built.total = sumMacros([built.total, ...addIt]); }
    // Troca pela tabela de substituição: vale a quantidade equivalente escolhida (day.overridesG).
    let fixouG = false;
    for (const it of built.items) {
      const k = `${meal.id}.${it.slot}`, g = day.overridesG?.[k];
      if (g > 0 && day.overrides?.[k] === it.food.id) { Object.assign(it, { g, ...macrosOf(it.food, g) }); fixouG = true; }
    }
    if (fixouG) built.total = sumMacros(built.items);
    if (doce && !recipe) built.conforto = true;
    if (focoFav.size) for (const it of built.items) if (focoFav.has(it.food.id)) it.foco = true;
    // Almoço que passou da meta (porções mínimas + um docinho combinado) desconta do jantar; o que faltou vai junto.
    if (main) carry = { p: target.p - built.total.p, c: target.c - built.total.c, f: target.f - built.total.f };
    else carry = { p: carry.p + base.p - built.total.p, c: carry.c + base.c - built.total.c, f: carry.f + base.f - built.total.f };
    if (recipe && chosen === undefined && !cm) built.auto = true;
    if (cm) built.casa = true;
    return { meal, status: 'pendente', target, plan: built, fbs: foodsBySlot, ...(cm ? { casa: true } : {}) };
  });

  const plannedPending = sumMacros(result.filter((r) => r.status === 'pendente').map((r) => r.plan.total));
  return { meals: result, consumed, remaining, projected: sumMacros([consumed, plannedPending]) };
}

/** Alimentos combinados para entrar nas refeições: fixos (prefs.adicoes) + só daquele dia (day.adicoes). */
export function adicoesDoDia(day, prefs = {}) {
  const out = {};
  for (const src of [prefs?.adicoes, day?.adicoes]) for (const [k, l] of Object.entries(src || {})) (out[k] ||= []).push(...(l || []));
  return out;
}

/** Estimativa de macros de uma refeição feita fora, a partir das calorias. */
export function estimateOut(kcal, targets) {
  const t = targets.kcal || 1;
  return { kcal, p: targets.p * kcal / t, c: targets.c * kcal / t, f: targets.f * kcal / t };
}

// ---------- Sugestões de receitas em cada refeição ----------
// Tipo da refeição pelo id (cardápio automático) ou pelo nome/horário (plano próprio).
export function mealKind(meal) {
  const id = meal?.id || '';
  if (id === 'cafe') return 'cafe';
  if (id === 'almoco' || id === 'jantar') return 'principal';
  if (id.startsWith('lanche') || id === 'ceia') return 'lanche';
  const n = norm(meal?.nome || '');
  if (/cafe|desjejum/.test(n)) return 'cafe';
  if (/almoco|jantar|janta/.test(n)) return 'principal';
  if (/lanche|ceia|colacao|merenda|pre.?treino|pos.?treino/.test(n)) return 'lanche';
  const h = parseInt((meal?.hora || '').slice(0, 2), 10);
  if (h >= 5 && h < 10) return 'cafe';
  if ((h >= 11 && h < 15) || (h >= 18 && h < 22)) return 'principal';
  return 'lanche';
}
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const SUGGEST_CATS = { cafe: ['cafe'], lanche: ['cafe', 'petisco', 'sobremesa', 'bebida'], principal: ['principal', 'salada'] };

/**
 * Receitas dos livros que cabem na refeição: ajusta as porções (meia em meia, de 0,5 a 2,5) para chegar
 * perto das calorias da refeição e prefere as que batem também a proteína. Gira um pouco por dia.
 * total: { kcal, p } da refeição no plano.
 */
export function recipeSuggestions(meal, total, dn = 0, excluded = [], n = 3, skip = [], opts = {}) {
  const kcal = total?.kcal || ((total?.p || 0) * 4 + (total?.c || 0) * 4 + (total?.f || 0) * 9);
  if (!(kcal > 40)) return [];
  const kind = meal?.lanche ? 'lanche' : mealKind(meal);
  const cats = SUGGEST_CATS[kind];
  // Meta da refeição em gramas (se veio só kcal e proteína, divide o resto entre carbo e gordura).
  const p = total?.p ?? kcal * 0.25 / 4;
  const c = total?.c ?? Math.max(0, kcal - p * 4) * 0.55 / 4;
  const f = total?.f ?? Math.max(0, kcal - p * 4 - c * 4) / 9;
  const target = { p, c, f };
  const tpl = templateMeal(meal);
  const out = [];
  for (const food of FOODS) {
    if (!food.livro || !cats.includes(food.categoria) || excluded.includes(food.id) || skip.includes(food.id) || levaExcluido(food, excluded)) continue;
    const k = food.kcal * food.unidade.g / 100;
    if (!(k > 0)) continue;
    const role = recipeRole(food);
    if (kind === 'principal') {
      // Sugestão de almoço/jantar é prato de verdade (acompanhamentos o app já coloca).
      if (role !== 'unico' && role !== 'proteina') continue;
      if ((food.p * 4) / food.kcal < 0.15) continue;
    }
    const combo = buildRecipeCombo(tpl, food, target, { excluded, dn });
    const m = combo.total;
    if (!(m.kcal > 0)) continue;
    let score = Math.abs(m.kcal - kcal) / kcal;
    if (p > 0) score += 0.5 * Math.abs(m.p - p) / Math.max(p, 10);
    if (opts.conforto) {
      const nm = norm(food.nome);
      const doce = food.categoria === 'sobremesa' || /chocolate|brigadeiro|bolo|cookie|brownie|cacau|mousse|panqueca doce|pudim|banoffee|beijinho|prestigio|nutella|doce de/.test(nm);
      const aconchego = /lasanha|escondidinho|estrogonofe|strogonoff|pizza|hamb|nhoque|risoto|macarr|parmegian|feijoada|torta/.test(nm);
      if (kind === 'principal' ? aconchego : doce) score -= 0.35;
    }
    if (score > 0.6) continue;
    const r = combo.items[0];
    out.push({ food, porcoes: combo.porcoes, g: r.g, ...m, score, combo, resumo: comboResumo(combo) });
  }
  out.sort((a, b) => a.score - b.score || a.food.id.localeCompare(b.food.id));
  const seen = new Set();
  const top = out.filter((x) => { const k = norm(x.food.nome); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, Math.max(n * 4, 12));
  if (!top.length) return [];
  const start = hash(dn * 13 + kind.length) % top.length;
  return Array.from({ length: Math.min(n, top.length) }, (_, i) => top[(start + i) % top.length]);
}

/** Refeição do cardápio automático que serve de molde para uma refeição do plano próprio. */
export function templateMeal(meal) {
  if (!meal) return MEALS[2];
  if (meal.slots) return meal;
  const kind = mealKind(meal);
  if (kind === 'cafe') return MEALS[0];
  if (kind === 'lanche') return MEALS[3];
  const h = parseInt((meal.hora || '').slice(0, 2), 10);
  return h >= 16 ? MEALS[4] : MEALS[2];
}
