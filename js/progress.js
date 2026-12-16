import { direcao } from './calc.js';
// Constância, conquistas e relatório do mês.

// Semana ISO (segunda a domingo) no formato AAAA-Wnn.
export function isoWeek(dateStr) {
  const d = new Date(dateStr + 'T12:00:00Z');
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const firstThu = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((d - firstThu) / 86400000 - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Semanas seguidas com check-in, contando até a semana atual (ou a anterior, se a atual ainda não teve). */
export function weekStreak(checkins, today) {
  const weeks = new Set(checkins.map((c) => isoWeek(c.data)));
  let streak = 0;
  const d = new Date(today + 'T12:00:00Z');
  if (!weeks.has(isoWeek(today))) d.setUTCDate(d.getUTCDate() - 7);
  while (weeks.has(isoWeek(d.toISOString().slice(0, 10)))) {
    streak++;
    d.setUTCDate(d.getUTCDate() - 7);
  }
  return streak;
}

export function yearWeeks(checkins, year) {
  return new Set(checkins.filter((c) => c.data.startsWith(String(year)) || isoWeek(c.data).startsWith(String(year))).map((c) => isoWeek(c.data)));
}

/** Conquistas. weights: [{x, y}] em ordem de data. */
export function achievements({ checkins, weights, days, waterGoalMl, today }) {
  const streak = weekStreak(checkins, today);
  const first = weights[0]?.y, last = weights[weights.length - 1]?.y;
  const lossPct = first && last ? ((first - last) / first) * 100 : 0;
  const waterDays = Object.values(days).filter((d) => (d.agua || 0) >= waterGoalMl).length;
  const fullDays = Object.values(days).filter((d) => Object.values(d.meals || {}).filter((m) => m.status === 'feita').length >= 4).length;
  return [
    { emoji: '✅', nome: 'Primeiro check-in', ok: checkins.length >= 1 },
    { emoji: '🔥', nome: '4 semanas seguidas de check-in', ok: streak >= 4 },
    { emoji: '🏅', nome: '12 semanas seguidas de check-in', ok: streak >= 12 },
    { emoji: '💧', nome: '7 dias batendo a meta de água', ok: waterDays >= 7 },
    { emoji: '🍽️', nome: '7 dias seguindo o cardápio', ok: fullDays >= 7 },
    { emoji: '📉', nome: '3% do peso inicial', ok: lossPct >= 3 },
    { emoji: '🥈', nome: '5% do peso inicial', ok: lossPct >= 5 },
    { emoji: '🥇', nome: '10% do peso inicial', ok: lossPct >= 10 },
  ];
}

const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

/** Relatório de um mês (AAAA-MM). */
export function monthReport({ month, checkins, days, weights, fats, waterGoalMl }) {
  const inMonth = (s) => s.startsWith(month);
  const cks = checkins.filter((c) => inMonth(c.data));
  const ds = Object.values(days).filter((d) => inMonth(d.date));
  const w = weights.filter((p) => inMonth(p.x));
  const f = fats.filter((p) => inMonth(p.x));
  const logged = ds.filter((d) => Object.keys(d.meals || {}).length);
  return {
    checkins: cks.length,
    adesao: avg(cks.map((c) => nota10(c, 'adesao')).filter(Boolean)),
    pesoVar: w.length >= 2 ? w[w.length - 1].y - w[0].y : null,
    pesoAtual: w.length ? w[w.length - 1].y : null,
    gorduraVar: f.length >= 2 ? f[f.length - 1].y - f[0].y : null,
    diasRegistrados: logged.length,
    refeicoesFeitas: logged.reduce((n, d) => n + Object.values(d.meals).filter((m) => m.status === 'feita').length, 0),
    agua: avg(ds.map((d) => d.agua).filter(Boolean)),
    diasAgua: ds.filter((d) => (d.agua || 0) >= waterGoalMl).length,
    sono: avg(ds.map((d) => d.sono).filter(Boolean)),
    estresse: avg(ds.map((d) => d.estresse).filter(Boolean)),
    extras: ds.reduce((n, d) => n + (d.extras || []).length, 0),
  };
}

const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Segunda-feira da semana de uma data. */
export function weekStart(dateStr) {
  const d = new Date(dateStr + 'T12:00:00Z');
  return addDays(dateStr, -((d.getUTCDay() + 6) % 7));
}

/**
 * Resumo automático da semana (segunda a domingo) até hoje.
 * mealsPerDay: quantas refeições o plano tem por dia. waterGoalFor(date): meta de água do dia.
 * Hoje só conta as refeições já marcadas, para não punir o dia que ainda não acabou.
 */
export function weekSummary({ days, date, today, mealsPerDay, waterGoalFor }) {
  const start = weekStart(date);
  const end = addDays(start, 6) < today ? addDays(start, 6) : today;
  let previstas = 0, seguidas = 0, aguaOk = 0, exercicio = 0, dias = 0;
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const day = days[d] || {};
    const marks = Object.values(day.meals || {});
    dias++;
    previstas += d === today ? marks.length : Math.max(mealsPerDay, marks.length);
    seguidas += marks.filter((m) => m.status === 'feita').length;
    if ((day.agua || 0) >= waterGoalFor(d)) aguaOk++;
    if ((day.atividades || []).length || (day.passos || 0) >= 8000) exercicio++;
  }
  const pct = previstas ? Math.round((seguidas / previstas) * 100) : null;
  return { inicio: start, fim: end, dias, previstas, seguidas, pct, aguaOk, exercicio };
}

/** Converte a adesão (%) numa nota de 1 a 5. */
export const adherenceScore = (pct) => (pct == null ? 3 : Math.min(5, Math.max(1, Math.round(pct / 25) + 1)));

/**
 * Ajuste pelo ritmo do peso (check-ins e avaliações das últimas 4 semanas).
 * Perder rápido demais (> 1% do peso por semana) puxa massa magra junto: sobe um pouco as calorias.
 * Peso parado há 3 semanas ou mais: desce um pouco. Ganhar massa sem ganho: sobe um pouco.
 */
export function ajusteRitmo({ weights, objetivo: obj, today }) {
  const objetivo = direcao(obj || 'perder');
  const ini = new Date(today + 'T12:00:00'); ini.setDate(ini.getDate() - 28);
  const desde = ini.toISOString().slice(0, 10);
  const pts = weights.filter((p) => p.x >= desde && p.x <= today);
  if (pts.length < 2) return { fator: 1, motivo: '' };
  const a = pts[0], b = pts[pts.length - 1];
  const dias = (new Date(b.x + 'T12:00:00') - new Date(a.x + 'T12:00:00')) / 864e5;
  if (dias < 10) return { fator: 1, motivo: '' };
  const porSemana = ((b.y - a.y) / dias) * 7;
  const pct = (porSemana / b.y) * 100;
  const kg = Math.abs(porSemana).toFixed(1).replace('.', ',');
  if (objetivo === 'perder' || !objetivo) {
    if (pct < -1) return { fator: 1.08, motivo: `Você está perdendo ${kg} kg por semana, rápido demais para preservar a massa magra. Subi um pouco as calorias.` };
    if (pct > -0.1 && dias >= 21) return { fator: 0.95, motivo: 'Seu peso ficou parado nas últimas semanas. Reduzi um pouco as calorias, mantendo a proteína alta.' };
  }
  if (objetivo === 'ganhar' && pct < 0.1 && dias >= 21) return { fator: 1.05, motivo: 'Seu peso não subiu nas últimas semanas. Aumentei um pouco as calorias.' };
  return { fator: 1, motivo: '' };
}

/** Nota de 1 a 10 de um check-in (os antigos eram de 1 a 5). */
export const nota10 = (c, k) => (c[k] == null ? null : c.escala === 10 ? c[k] : c[k] * 2);

const clamp10 = (v) => (v == null || Number.isNaN(v) ? null : Math.min(10, Math.max(1, Math.round(v))));

/**
 * Notas do check-in (1 a 10) calculadas pelo que ela registrou na semana.
 * null = sem registro suficiente (ela escolhe).
 */
export function notasSemana({ days, wk }) {
  const ds = [];
  for (let d = wk.inicio; d <= wk.fim; d = addDays(d, 1)) if (days[d]) ds.push(days[d]);
  const sonoDia = ds.map((d) => {
    const v = [];
    if (d.sono) v.push(d.sono * 2);
    if (d.horasSono) v.push(d.horasSono >= 7 ? 10 : d.horasSono >= 6 ? 7 : d.horasSono >= 5 ? 5 : 3);
    return v.length ? avg(v) : null;
  }).filter((v) => v != null);
  const calmaDia = ds.filter((d) => d.estresse).map((d) => (6 - d.estresse) * 2);
  const sono = clamp10(avg(sonoDia));
  const calma = clamp10(avg(calmaDia));
  const temRegistro = ds.some((d) => Object.keys(d.meals || {}).length || (d.extras || []).length || (d.sintomas || []).length);
  const deslizes = ds.filter((d) => Object.values(d.meals || {}).some((m) => m.status === 'fora') || (d.extras || []).some((x) => !x.refeicao || x.refeicao === 'extra')).length;
  const fomeSint = ds.filter((d) => (d.sintomas || []).some((x) => x === 'fome' || x === 'doce')).length;
  const exercicio = wk.exercicio ? clamp10((wk.exercicio / 4) * 10) : wk.dias >= 3 ? 1 : null;
  const energiaBase = [sono, calma, exercicio && exercicio >= 5 ? 8 : null].filter((v) => v != null);
  return {
    adesao: wk.pct == null ? null : clamp10(wk.pct / 10),
    agua: wk.dias ? clamp10((wk.aguaOk / wk.dias) * 10) : null,
    exercicio,
    sono,
    estresse: calma,
    energia: energiaBase.length ? clamp10(avg(energiaBase)) : null,
    fome: temRegistro ? clamp10(10 - deslizes * 1.5 - fomeSint) : null,
  };
}
