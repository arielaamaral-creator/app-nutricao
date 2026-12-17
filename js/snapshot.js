// Visão do estado sem depender da tela: avaliação vigente, metas e cardápio de um dia.
// Usado pelo servidor (conector do Claude); espelha a lógica da tela Hoje.
import { evaluate, dailyTargets } from './calc.js';
import { planDay, portionLabel, MEALS } from './menu.js';
import { planAverage, planDayCustom } from './plan.js';
import { setCustomFoods, FOOD_BY_ID } from './foods.js';
import { registrarSuplementosManuais } from './suplementos.js';
import { refreshBookRestrictions } from './questionario.js';
import { recipeFoods } from './recipes.js';
import { activityBonus } from './activity.js';
import { waterGoal } from './extras.js';
import { weekSummary } from './progress.js';
import { prefsComPais } from './paises.js';

export function loadFoods(state) {
  // Não substitui uma refeição de quem ainda não usava livros no cardápio.
  state.prefs ||= {};
  state.prefs.receitasPorDia ??= state.receitasLivros?.length ? 1 : 0;
  refreshBookRestrictions(state);
  setCustomFoods(state.customFoods || []);
  setCustomFoods(state.customFoods || [], recipeFoods(state));
  registrarSuplementosManuais(state.suplementos || [], FOOD_BY_ID);
}

export function currentEvaluation(state) {
  const assess = [...(state.assessments || [])].sort((a, b) => a.data.localeCompare(b.data));
  const checks = [...(state.checkins || [])].filter((c) => c.peso).sort((a, b) => a.data.localeCompare(b.data));
  const lastA = assess[assess.length - 1];
  const lastC = checks[checks.length - 1];
  if (!lastA && !lastC) return null;
  let a = lastA || { data: lastC.data, peso: lastC.peso, protocolo: 'nenhum', dobras: {}, circ: {} };
  if (lastC && lastC.data > a.data) a = { ...a, peso: lastC.peso, data: lastC.data };
  const ev = evaluate(state.profile || {}, a);
  return ev.get ? ev : null;
}

export const usingOwnPlan = (state) => !!(state.plan?.ativo && state.plan.refeicoes?.some((r) => r.opcoes.length));

export function targetsFor(state, ev, day) {
  if (usingOwnPlan(state)) return planAverage(state.plan);
  if (!ev) return null;
  const t = dailyTargets(ev, state.profile.objetivo, day?.tipo || 'normal');
  const g = state.prefs?.proteinaGkg;
  const out = g ? { ...t, p: g * ev.peso, c: Math.max(50, (t.kcal - g * ev.peso * 4 - t.f * 9) / 4) } : t;
  const b = day ? activityBonus(day) : 0;
  return b ? { ...out, kcal: out.kcal + b, c: out.c + b / 4, bonus: b } : out;
}

export function emptyDay(date) {
  return { date, tipo: 'normal', meals: {}, overrides: {}, extras: [], planChoice: {} };
}

/** Cardápio do dia em texto, para o conector. */
export function menuText(state, date) {
  const day = { ...emptyDay(date), ...(state.days?.[date] || {}) };
  const ev = currentEvaluation(state);
  if (usingOwnPlan(state)) {
    const plan = planDayCustom(state.plan, day, state.prefs);
    return 'Ela segue o próprio plano (Meu plano):\n' + plan.meals.map((r) => `${r.meal.nome}${r.meal.hora ? ` (${r.meal.hora})` : ''}: ${r.status !== 'pendente' ? r.status : `${r.option?.nome || 'opção'}: ${r.items.map((it) => `${it.food?.nome || it.nome} ${Math.round(it.g || 0)} g`).join('; ')} (~${Math.round(r.total.kcal)} kcal)`}`).join('\n');
  }
  const t = targetsFor(state, ev, day);
  if (!t) return 'Ainda não há cardápio: falta preencher o perfil e uma avaliação ou um peso no app.';
  const plan = planDay(t, day, state.excluded || [], prefsComPais(state));
  const lines = plan.meals.map((r) => {
    const head = `${r.meal.nome} (${r.meal.hora})`;
    if (r.status !== 'pendente') return `${head}: ${r.status}${r.eaten ? `, ${Math.round(r.eaten.kcal)} kcal` : ''}`;
    const items = r.plan.items.map((it) => `${it.food.nome} ${portionLabel(it.food, it.g)}`).join('; ');
    return `${head}: ${items} (~${Math.round(r.plan.total.kcal)} kcal)`;
  });
  lines.push(`Previsto no dia: ${Math.round(plan.projected.kcal)} de ${Math.round(t.kcal)} kcal; proteína ${Math.round(plan.projected.p)}/${Math.round(t.p)} g.`);
  return lines.join('\n');
}

function weightOn(state, date) {
  const pts = [...(state.assessments || []).map((a) => ({ x: a.data, y: Number(a.peso) })), ...(state.checkins || []).filter((c) => c.peso).map((c) => ({ x: c.data, y: Number(c.peso) }))]
    .filter((p) => p.y > 0).sort((a, b) => a.x.localeCompare(b.x));
  const before = pts.filter((p) => p.x <= date);
  return (before.length ? before[before.length - 1] : pts[0])?.y || null;
}

/** Resumo da semana atual, igual ao do check-in no app. */
export function weekOf(state, today) {
  const mealsPerDay = usingOwnPlan(state)
    ? state.plan.refeicoes.filter((r) => r.opcoes.length).length
    : MEALS.filter((m) => !(state.prefs?.off || []).includes(m.id)).length;
  return weekSummary({ days: state.days || {}, date: today, today, mealsPerDay, waterGoalFor: (d) => waterGoal(weightOn(state, d)) });
}
