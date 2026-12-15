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
    adesao: avg(cks.map((c) => c.adesao).filter(Boolean)),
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
