// Plano próprio: refeições com várias opções, montado pela usuária (ou copiado do plano da nutricionista).
import { FOOD_BY_ID } from './foods.js';
import { macrosOf, sumMacros, dayNumber } from './menu.js';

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
 * Dia no modo plano próprio.
 * day.planChoice: { [mealId]: optionId }
 * day.meals: { [mealId]: { status: 'feita'|'pulada'|'fora', eaten } }
 */
export function planDayCustom(plan, day) {
  let consumed = { kcal: 0, p: 0, c: 0, f: 0 };
  let pending = { kcal: 0, p: 0, c: 0, f: 0 };
  const dn = dayNumber(day.date);
  const meals = plan.refeicoes.map((meal) => {
    const option = chosenOption(meal, day, dn);
    const total = optionTotal(option);
    const st = day.meals?.[meal.id];
    if (st?.status === 'feita' || st?.status === 'fora') consumed = sumMacros([consumed, st.eaten]);
    else if (st?.status !== 'pulada') pending = sumMacros([pending, total]);
    return { meal, option, total, status: st?.status || 'pendente', eaten: st?.eaten, items: (option?.itens || []).map(itemMacros).filter(Boolean) };
  });
  for (const x of day.extras || []) consumed = sumMacros([consumed, x]);
  return { meals, consumed, projected: sumMacros([consumed, pending]) };
}
