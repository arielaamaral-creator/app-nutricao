// Plano próprio: refeições com várias opções, montado pela usuária (ou copiado do plano da nutricionista).
import { FOOD_BY_ID } from './foods.js';
import { MEALS, macrosOf, sumMacros, dayNumber, adicoesDoDia, planDay, autoRecipe, buildRecipeCombo, templateMeal, portionLabel } from './menu.js';

export function emptyPlan() {
  return { ativo: false, refeicoes: [] };
}

export function itemMacros(item) {
  const food = FOOD_BY_ID[item.foodId];
  return food ? { food, g: item.g, ...macrosOf(food, item.g) } : null;
}

export function optionTotal(option) {
  return sumMacros((option?.itens || []).map(itemMacros).filter(Boolean));
}

/** Média de calorias e macros do plano, usando a média das opções de cada refeição. */
export function planAverage(plan) {
  const perMeal = plan.refeicoes.filter((r) => r.opcoes.length).map((r) => {
    const totals = r.opcoes.map(optionTotal);
    const n = totals.length;
    const s = sumMacros(totals);
    return { kcal: s.kcal / n, p: s.p / n, c: s.c / n, f: s.f / n };
  });
  return sumMacros(perMeal);
}

/** Opção escolhida no dia; sem escolha, faz rodízio entre as opções. */
export function chosenOption(meal, day, dn = dayNumber(day.date)) {
  if (!meal.opcoes.length) return null;
  const choiceId = day.planChoice?.[meal.id];
  return meal.opcoes.find((o) => o.id === choiceId) || meal.opcoes[dn % meal.opcoes.length];
}

/**
 * Receita escolhida no Hoje no lugar das opções do plano: day.receitas[mealId] = "foodId|gramas".
 * A receita entra como guia: porção ajustada às calorias da opção do plano e acompanhamentos
 * que fazem sentido (arroz, feijão, salada...). Sem a refeição do plano, vale a porção gravada.
 */
export function recipeOption(day, meal, base = null) {
  const mealId = typeof meal === 'string' ? meal : meal?.id;
  const v = day.receitas?.[mealId];
  if (!v || typeof v !== 'string') return null;
  const [foodId, g] = v.split('|');
  const food = FOOD_BY_ID[foodId];
  if (!food) return null;
  const t = base ? optionTotal(base) : null;
  if (typeof meal === 'object' && t && t.kcal > 0) {
    const combo = buildRecipeCombo(templateMeal(meal), food, { p: t.p, c: t.c, f: t.f }, { dn: dayNumber(day.date) });
    return { id: 'receita', nome: food.nome, receita: true, itens: combo.items.map((it) => ({ foodId: it.food.id, g: Math.round(it.g) })) };
  }
  return { id: 'receita', nome: food.nome, receita: true, itens: [{ foodId, g: Number(g) || food.unidade?.g || 100 }] };
}

/**
 * Trocas da tabela de substituição só naquele dia: day.trocas[mealId][optionId][foodIdOriginal] = { foodId, g }.
 * O item trocado guarda de onde veio (trocadoDe) para poder voltar.
 */
export function aplicarTrocas(day, mealId, option) {
  const t = option && day?.trocas?.[mealId]?.[option.id];
  if (!t || !Object.keys(t).length) return option;
  return { ...option, itens: option.itens.map((it) => {
    const x = t[it.foodId];
    return x && FOOD_BY_ID[x.foodId] ? { foodId: x.foodId, g: x.g, trocadoDe: it.foodId } : it;
  }) };
}

/**
 * Dia no modo plano próprio.
 * day.planChoice: { [mealId]: optionId }
 * day.meals: { [mealId]: { status: 'feita'|'pulada'|'fora', eaten } }
 */
const KEY_REF = { cafe: /caf[eé]|desjejum/i, lancheManha: /lanche|merenda|colação/i, almoco: /almo[cç]o/i, lancheTarde: /lanche|merenda/i, jantar: /jantar/i };
const minutos = (h) => { const [a, b] = String(h || '').split(':').map(Number); return Number.isFinite(a) ? a * 60 + (b || 0) : null; };
/** Refeição do Meu plano que corresponde a um id (o próprio id do plano, ou cafe/almoco/lancheTarde/... pelo nome e horário). */
export function refeicaoDoPlano(plan, ref) {
  const rs = plan?.refeicoes || [];
  const direto = rs.find((r) => r.id === ref);
  if (direto || !rs.length) return direto || null;
  const m = MEALS.find((x) => x.id === ref);
  if (!m) return null;
  const alvo = minutos(m.hora);
  const dist = (r) => { const t = minutos(r.hora); return t === null ? 999 : Math.abs(t - alvo); };
  const porNome = rs.filter((r) => KEY_REF[ref]?.test(r.nome));
  const lista = porNome.length ? porNome : rs;
  return [...lista].sort((a, b) => dist(a) - dist(b))[0] || null;
}

export function planDayCustom(plan, day, prefs = {}) {
  const adic = {};
  for (const [k, l] of Object.entries(adicoesDoDia(day, prefs))) { const r = refeicaoDoPlano(plan, k); if (r) (adic[r.id] ||= []).push(...l); }
  let consumed = { kcal: 0, p: 0, c: 0, f: 0 };
  let pending = { kcal: 0, p: 0, c: 0, f: 0 };
  const dn = dayNumber(day.date);
  const meals = plan.refeicoes.map((meal) => {
    const option = aplicarTrocas(day, meal.id, recipeOption(day, meal, chosenOption(meal, day, dn)) || chosenOption(meal, day, dn));
    const add = (adic[meal.id] || []).filter((x) => x.g > 0).map(itemMacros).filter(Boolean).map((x) => ({ ...x, adicao: true }));
    const total = sumMacros([optionTotal(option), ...add]);
    const st = day.meals?.[meal.id];
    if (st?.status === 'feita' || st?.status === 'fora') consumed = sumMacros([consumed, st.eaten]);
    else if (st?.status !== 'pulada') pending = sumMacros([pending, total]);
    const items = (option?.itens || []).map((it) => { const m = itemMacros(it); return m && it.trocadoDe ? { ...m, trocadoDe: it.trocadoDe } : m; }).filter(Boolean);
    return { meal, option, total, status: st?.status || 'pendente', eaten: st?.eaten, items: [...items, ...add] };
  });
  for (const x of day.extras || []) consumed = sumMacros([consumed, x]);
  return { meals, consumed, projected: sumMacros([consumed, pending]) };
}

// ---------- Plano gerado pelo app (ou pelo nutri do Claude) ----------
const round5 = (g) => Math.max(5, Math.round(g / 5) * 5);
const addDays = (date, n) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const optName = (itens) => {
  const foods = itens.map((it) => FOOD_BY_ID[it.foodId]).filter(Boolean);
  const main = foods.filter((f) => !['vegetal', 'gordura'].includes(f.grupo));
  return (main.length ? main : foods).slice(0, 3).map((f) => f.nome.replace(/\s*\(.*?\)/, '')).join(', ');
};

/**
 * Monta um plano com várias opções por refeição a partir do cardápio automático.
 * Cada opção usa a rotação de alimentos de um dia diferente; com receitas dos livros importadas,
 * a última opção de cada refeição é uma receita que cabe nas calorias.
 */
export function generatePlan(targets, { excluded = [], prefs = {}, date, opcoes = 3, receitas = true } = {}) {
  const n = Math.max(1, Math.min(4, Math.round(opcoes) || 3));
  const dn0 = dayNumber(date);
  const byMeal = new Map();
  const plans = [];
  for (let i = 0; i < n + 3 && plans.length < n + 3; i++) {
    plans.push(planDay(targets, { date: addDays(date, i), meals: {}, extras: [] }, excluded, { ...prefs, receitasPorDia: 0, adicoes: null, suplementos: null }));
  }
  for (const p of plans) {
    for (const r of p.meals) {
      if (!byMeal.has(r.meal.id)) byMeal.set(r.meal.id, { meal: r.meal, target: r.target, opts: [], seen: new Set() });
      const e = byMeal.get(r.meal.id);
      const itens = r.plan.items.map((it) => ({ foodId: it.food.id, g: round5(it.g) }));
      const sig = itens.map((x) => x.foodId).sort().join('|');
      if (!e.seen.has(sig)) { e.seen.add(sig); e.opts.push(itens); }
    }
  }
  const refeicoes = [...byMeal.values()].map(({ meal, target, opts }, mi) => {
    let list = opts.slice(0, n).map((itens) => ({ nome: optName(itens), itens }));
    if (receitas && n > 1) {
      const rec = autoRecipe(meal, target, dn0 + mi, excluded);
      if (rec) {
        const b = buildRecipeCombo(meal, rec, target, { excluded, dn: dn0 + mi });
        list = [...list.slice(0, n - 1), { nome: rec.nome, itens: b.items.map((it) => ({ foodId: it.food.id, g: it.food.receita ? it.g : round5(it.g) })) }];
      }
    }
    return {
      id: meal.id, nome: meal.nome, hora: meal.hora,
      opcoes: list.map((o, i) => ({ id: `${meal.id}_${i + 1}`, nome: `Opção ${i + 1}: ${o.nome}`, itens: o.itens })),
    };
  });
  return { ativo: true, gerado: date, refeicoes };
}

/** Plano inteiro em texto, com o número de cada opção (para o nutri do Claude). */
export function planText(plan) {
  return plan.refeicoes.map((m) => `${m.nome} [${m.id}]${m.hora ? ` ${m.hora}` : ''}:\n` + m.opcoes.map((o, i) => {
    const t = optionTotal(o);
    const its = o.itens.map((it) => { const f = FOOD_BY_ID[it.foodId]; return f ? `${f.nome} ${portionLabel(f, it.g)}` : null; }).filter(Boolean).join('; ');
    return `  ${i + 1}) ${its} (~${Math.round(t.kcal)} kcal, P ${Math.round(t.p)} g)`;
  }).join('\n')).join('\n');
}
