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
  },
  {
    id: 'lancheManha', nome: 'Lanche da manhã', hora: '10:00', share: 0.1,
    slots: [
      { key: 'fruta', tipo: 'fixo', opcoes: ['maca', 'laranja', 'pera', 'manga', 'mexerica', 'goiaba'] },
      { key: 'prot', tipo: 'proteina', opcoes: ['iogurte', 'cottage', 'iogurte'] },
      { key: 'gord', tipo: 'gordura', opcoes: ['castanha', 'pastaAmendoim', 'caju', 'amendoa'] },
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
export function pickFood(slot, dayNum, mealIdx, slotIdx, excluded = [], override) {
  if (override && FOOD_BY_ID[override] && !excluded.includes(override)) return FOOD_BY_ID[override];
  const allowed = slot.opcoes.filter((id) => !excluded.includes(id));
  if (allowed.length) return FOOD_BY_ID[allowed[(dayNum + mealIdx * 3 + slotIdx) % allowed.length]];
  const group = FOOD_BY_ID[slot.opcoes[0]].grupo;
  const alt = FOODS.find((f) => f.grupo === group && !excluded.includes(f.id));
  return alt || null;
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
        g = roundPortion(food, raw, 20);
      } else if (tipo === 'carb') {
        g = rem.c > 0 ? roundPortion(food, rem.c / (food.c / 100), 10) : 0;
      } else {
        g = rem.f > 0 ? roundPortion(food, rem.f / (food.f / 100), 0) : 0;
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
  return cands[hash(dn * 7 + MEALS.indexOf(meal)) % cands.length];
}

/** Lista de substituições equivalentes para um item. */
export function substitutes(item, excluded = []) {
  // Vegetais trocam pela mesma quantidade.
  if (item.food.grupo === 'vegetal') {
    return FOODS.filter((f) => f.grupo === 'vegetal' && f.id !== item.food.id && !excluded.includes(f.id))
      .map((f) => ({ food: f, g: item.g }));
  }
  const key = SUB_KEY[item.food.grupo];
  if (!key) return [];
  const ref = item.food[key] * item.g;
  return FOODS
    .filter((f) => f.grupo === item.food.grupo && f.id !== item.food.id && !excluded.includes(f.id) && f[key] > 0)
    .map((f) => {
      const g = roundPortion(f, ref / f[key], 5);
      return { food: f, g };
    })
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
export function planDay(targets, day, excluded = [], prefs = {}) {
  const dn = dayNumber(day.date);
  const meals = day.meals || {};
  const off = new Set((prefs.off || []).filter((id) => !meals[id]));
  const fixos = prefs.fixos || {};
  const MEALS_ON = MEALS.filter((m) => !off.has(m.id));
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

  const result = MEALS_ON.map((meal) => {
    const mi = MEALS.indexOf(meal);
    const st = meals[meal.id] || { status: 'pendente' };
    const foodsBySlot = {};
    meal.slots.forEach((slot, si) => {
      const key = `${meal.id}.${slot.key}`;
      foodsBySlot[slot.key] = pickFood(slot, dn, mi, si, excluded, day.overrides?.[key] || fixos[key]);
    });
    if (st.status === 'feita' || st.status === 'fora' || st.status === 'pulada') {
      return { meal, status: st.status, eaten: st.eaten, plan: st.plan || null, outKcal: st.outKcal };
    }
    const k = pendingShare > 0 ? meal.share / pendingShare : 0;
    const target = { p: remaining.p * k, c: remaining.c * k, f: remaining.f * k };
    const chosen = day.receitas?.[meal.id];
    const recipe = chosen === undefined ? auto[meal.id] : FOOD_BY_ID[chosen];
    const built = recipe ? buildRecipeMeal(recipe, target) : buildMeal(meal, target, foodsBySlot);
    if (recipe && chosen === undefined) built.auto = true;
    return { meal, status: 'pendente', target, plan: built };
  });

  const plannedPending = sumMacros(result.filter((r) => r.status === 'pendente').map((r) => r.plan.total));
  return { meals: result, consumed, remaining, projected: sumMacros([consumed, plannedPending]) };
}

/** Estimativa de macros de uma refeição feita fora, a partir das calorias. */
export function estimateOut(kcal, targets) {
  const t = targets.kcal || 1;
  return { kcal, p: targets.p * kcal / t, c: targets.c * kcal / t, f: targets.f * kcal / t };
}
