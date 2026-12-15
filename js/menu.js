// Monta o cardápio do dia a partir das metas e da rotina.
import { FOODS, FOOD_BY_ID } from './foods.js';

// Estrutura das refeições. share = fração das calorias do dia.
// tipo do slot: proteina, carb e gordura são ajustados para bater as metas;
// fixo usa uma porção padrão (fruta, feijão, salada).
export const MEALS = [
  {
    id: 'cafe', nome: 'Café da manhã', hora: '07:00', share: 0.2,
    slots: [
      { key: 'carb', tipo: 'carb', opcoes: ['paoFrances', 'paoIntegral', 'tapioca', 'cuscuz', 'aveia'] },
      { key: 'prot', tipo: 'proteina', opcoes: ['ovo', 'cottage', 'ovo', 'iogurte'] },
      { key: 'fruta', tipo: 'fixo', opcoes: ['banana', 'mamao', 'morango', 'maca', 'abacaxi', 'kiwi'] },
    ],
    // Combinações que fazem sentido juntas (o rodízio escolhe uma por dia).
    combos: [
      { carb: 'paoFrances', prot: 'ovo', fruta: 'mamao', _s: 'salgado' },
      { carb: 'tapioca', prot: 'ovo', fruta: 'morango', _s: 'salgado' },
      { carb: 'aveia', prot: 'iogurte', fruta: 'banana', _s: 'doce' },
      { carb: 'paoIntegral', prot: 'minas', fruta: 'abacaxi', _s: 'salgado' },
      { carb: 'cuscuz', prot: 'ovo', fruta: 'melao', _s: 'salgado' },
      { carb: 'paoIntegral', prot: 'ricota', fruta: 'morango', _s: 'salgado' },
      { carb: 'tapioca', prot: 'minas', fruta: 'kiwi', _s: 'salgado' },
      { carb: 'granola', prot: 'iogurteGrego', fruta: 'mamao', _s: 'doce' },
      { carb: 'aveia', prot: 'whey', fruta: 'banana', _s: 'doce' },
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
      { prot: 'peru', fruta: 'uva', _s: 'salgado' },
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
    ],
    combos: [
      { prot: 'iogurte', carb: 'aveia', fruta: 'morango', _s: 'doce' },
      { prot: 'ovo', carb: 'paoIntegral', _s: 'salgado' },
      { prot: 'whey', carb: 'aveia', fruta: 'banana', _s: 'doce' },
      { prot: 'peru', carb: 'paoIntegral', fruta: 'uva', _s: 'salgado' },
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
  return food.porUnidade ? Math.round(Math.max(food.unidade.g, Math.round(v / food.unidade.g) * food.unidade.g) * 10) / 10 : Math.round(v / 5) * 5 || v;
}

// Jantar em formato de lanche, para quem prefere comer mais leve à noite.
export const JANTAR_LANCHE = {
  id: 'jantar', nome: 'Jantar', hora: '19:30', share: 0.25, lanche: true,
  slots: [
    { key: 'prot', tipo: 'proteina', opcoes: ['ovo', 'frango', 'atum', 'peru'] },
    { key: 'carb', tipo: 'carb', opcoes: ['paoIntegral', 'tapioca', 'wrap', 'cuscuz'] },
    { key: 'veg1', tipo: 'fixo', opcoes: ['salada'] },
    { key: 'gord', tipo: 'gordura', opcoes: ['abacate', 'azeite'] },
  ],
  combos: [
    { prot: 'frango', carb: 'tapioca', veg1: 'salada', gord: 'azeite' },
    { prot: 'ovo', carb: 'paoIntegral', veg1: 'salada', gord: 'azeite' },
    { prot: 'frango', carb: 'wrap', veg1: 'salada', gord: 'azeite' },
    { prot: 'atum', carb: 'paoIntegral', veg1: 'salada', gord: 'azeite' },
    { prot: 'ovo', carb: 'cuscuz', veg1: 'salada', gord: 'azeite' },
    { prot: 'peru', carb: 'tapioca', veg1: 'salada', gord: 'abacate' },
  ],
};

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

/** Combinação do dia para café e lanches (sem alimentos que ela tirou). */
const comboFoods = (c) => Object.entries(c).filter(([k]) => !k.startsWith('_')).map(([, id]) => id);
export function pickCombo(meal, dayNum, mealIdx = 0, excluded = [], used = new Set(), sabor = '') {
  let ok = (meal.combos || []).filter((c) => comboFoods(c).every((id) => FOOD_BY_ID[id] && !excluded.includes(id)));
  // Quem prefere doce ou salgado recebe mais dessas combinações (sem ficar só com uma).
  if (sabor) { const pref = ok.filter((c) => c._s === sabor); if (pref.length >= 2) ok = pref; }
  if (!ok.length) return null;
  const start = (dayNum + mealIdx) % ok.length;
  for (let i = 0; i < ok.length; i++) {
    const c = ok[(start + i) % ok.length];
    if (!comboFoods(c).some((id) => used.has(id))) return c;
  }
  return ok[start];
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
  const order = ['fixo', 'proteina', 'carb', 'gordura'];
  for (const tipo of order) {
    for (const slot of meal.slots.filter((s) => s.tipo === tipo)) {
      const food = foodsBySlot[slot.key];
      if (!food) continue;
      let g;
      if (tipo === 'fixo') {
        g = FIXED_G[food.grupo] ?? food.unidade.g;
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
    if (!f.livro || !cats.includes(f.categoria) || excluded.includes(f.id)) return false;
    const k = f.kcal * f.unidade.g / 100;
    if (!(k >= kcalTarget * 0.6 && k <= kcalTarget * 1.15)) return false;
    // Almoço e jantar precisam de proteína de verdade.
    return cats[0] !== 'principal' || (f.p * f.unidade.g / 100) * 4 / k >= 0.2;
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

export function planDay(targets, day, excluded = [], prefs = {}) {
  const dn = dayNumber(day.date);
  const meals = day.meals || {};
  // Com caneta: lanches sempre ligados e refeições principais menores (pouco volume de cada vez).
  const off = new Set((prefs.off || []).filter((id) => !meals[id] && !(prefs.caneta && id.startsWith('lanche'))));
  const fixos = prefs.fixos || {};
  const SHARE_CANETA = { cafe: 0.2, lancheManha: 0.15, almoco: 0.25, lancheTarde: 0.17, jantar: 0.23 };
  const MEALS_ON = MEALS.filter((m) => !off.has(m.id)).map((m) => (m.id === 'jantar' && prefs.jantarLanche ? JANTAR_LANCHE : m))
    .map((m) => (prefs.caneta && SHARE_CANETA[m.id] ? { ...m, share: SHARE_CANETA[m.id] } : m));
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

  // Receitas dos livros que o próprio app coloca no cardápio.
  const auto = {};
  const order = autoRecipeOrder(MEALS_ON, dn);
  let want = Math.max(0, Math.min(3, Number(prefs.receitasPorDia ?? 1) || 0));
  for (const meal of order) {
    if (!want) break;
    const st = meals[meal.id];
    if (st && st.status !== 'pendente') { want--; continue; }
    if (day.receitas?.[meal.id] !== undefined) { want--; continue; }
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
    const combo = pickCombo(meal, dn, mi, suplWhey ? [...excluded, 'whey'] : excluded, used, meal.id === 'cafe' || meal.id.startsWith('lanche') ? prefs.sabor : '');
    meal.slots.forEach((slot, si) => {
      const key = `${meal.id}.${slot.key}`;
      const over = day.overrides?.[key] || fixos[key];
      if (combo && !over) foodsBySlot[slot.key] = combo[slot.key] ? FOOD_BY_ID[combo[slot.key]] : null;
      else foodsBySlot[slot.key] = pickFood(slot, dn, mi, si, excluded, over);
      // Fase do ciclo pedindo conforto: jantar com carboidrato mais "abraço" (massa, purê, polenta).
      if (prefs.conforto && meal.id === 'jantar' && !meal.lanche && slot.key === 'carb' && !over) {
        const c = CONFORTO_CARB.filter((id) => FOOD_BY_ID[id] && !excluded.includes(id));
        if (c.length) foodsBySlot.carb = FOOD_BY_ID[c[dn % c.length]];
      }
    });
    for (const f of Object.values(foodsBySlot)) if (f && ['proteina', 'carb', 'fruta', 'laticinio'].includes(f.grupo)) used.add(f.id);
    if (st.status === 'feita' || st.status === 'fora' || st.status === 'pulada') {
      return { meal, status: st.status, eaten: st.eaten, plan: st.plan || null, outKcal: st.outKcal };
    }
    const k = pendingShare > 0 ? meal.share / pendingShare : 0;
    const main = mealKind(meal) === 'principal';
    const base = { p: remaining.p * k, c: remaining.c * k, f: remaining.f * k };
    const target = main ? { p: Math.max(0, base.p + carry.p), c: Math.max(0, base.c + carry.c), f: Math.max(0, base.f + carry.f) } : base;
    const chosen = day.receitas?.[meal.id];
    const recipe = chosen === undefined ? auto[meal.id] : FOOD_BY_ID[chosen];
    // Fase do ciclo pedindo doce: um docinho de verdade no lanche da tarde, já descontado da meta.
    const doce = !recipe && prefs.conforto && meal.id === lancheDoce && chocDoce(excluded)
      ? { slot: 'doce', tipo: 'fixo', food: chocDoce(excluded), g: 20, ...macrosOf(chocDoce(excluded), 20) } : null;
    const extras = [...(doce ? [doce] : []), ...(supl[meal.id] || []).filter((x) => FOOD_BY_ID[x.foodId]).map((x) => ({ slot: 'supl_' + x.foodId, tipo: 'fixo', suplemento: true, food: FOOD_BY_ID[x.foodId], g: x.g, ...macrosOf(FOOD_BY_ID[x.foodId], x.g) })),
      ...(adic[meal.id] || []).filter((x) => FOOD_BY_ID[x.foodId] && x.g > 0).map((x) => ({ slot: 'add_' + x.foodId, tipo: 'fixo', adicao: true, food: FOOD_BY_ID[x.foodId], g: x.g, ...macrosOf(FOOD_BY_ID[x.foodId], x.g) }))];
    const ext = sumMacros(extras);
    const tgt = extras.length ? { p: Math.max(0, target.p - ext.p), c: Math.max(0, target.c - ext.c), f: Math.max(0, target.f - ext.f) } : target;
    const built = recipe ? buildRecipeMeal(recipe, extras.some((x) => x.suplemento || x.adicao) ? tgt : target) : buildMeal(meal, tgt, foodsBySlot);
    const addIt = recipe ? extras.filter((x) => x.suplemento || x.adicao) : extras;
    if (addIt.length) { built.items.push(...addIt); built.total = sumMacros([built.total, ...addIt]); }
    if (doce && !recipe) built.conforto = true;
    if (main) carry = { p: 0, c: 0, f: 0 };
    else carry = { p: carry.p + base.p - built.total.p, c: carry.c + base.c - built.total.c, f: carry.f + base.f - built.total.f };
    if (recipe && chosen === undefined) built.auto = true;
    return { meal, status: 'pendente', target, plan: built };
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
  const kind = mealKind(meal);
  const cats = SUGGEST_CATS[kind];
  const out = [];
  for (const f of FOODS) {
    if (!f.livro || !cats.includes(f.categoria) || excluded.includes(f.id) || skip.includes(f.id)) continue;
    const k = f.kcal * f.unidade.g / 100;
    if (!(k > 0)) continue;
    const ratio = kcal / k;
    if (ratio < 0.4 || ratio > 2.75) continue;
    const porcoes = Math.min(2.5, Math.max(0.5, Math.round(ratio * 2) / 2));
    const g = porcoes * f.unidade.g;
    const m = macrosOf(f, g);
    if (kind === 'principal' && (m.p * 4) / m.kcal < 0.15) continue;
    let score = Math.abs(m.kcal - kcal) / kcal;
    if (total?.p > 0) score += 0.5 * Math.abs(m.p - total.p) / Math.max(total.p, 10);
    if (opts.conforto) {
      const nm = norm(f.nome);
      const doce = f.categoria === 'sobremesa' || /chocolate|brigadeiro|bolo|cookie|brownie|cacau|mousse|panqueca doce|pudim|banoffee|beijinho|prestigio|nutella|doce de/.test(nm);
      const aconchego = /lasanha|escondidinho|estrogonofe|strogonoff|pizza|hamb|nhoque|risoto|macarr|parmegian|feijoada|torta/.test(nm);
      if (kind === 'principal' ? aconchego : doce) score -= 0.35;
    }
    out.push({ food: f, porcoes, g, ...m, score });
  }
  out.sort((a, b) => a.score - b.score || a.food.id.localeCompare(b.food.id));
  const seen = new Set();
  const top = out.filter((x) => { const k = norm(x.food.nome); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, Math.max(n * 4, 12));
  if (!top.length) return [];
  const start = hash(dn * 13 + kind.length) % top.length;
  return Array.from({ length: Math.min(n, top.length) }, (_, i) => top[(start + i) % top.length]);
}
