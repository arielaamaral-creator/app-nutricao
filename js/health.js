// Treinos e passos vindos do relógio pelo celular (Zepp → Health Connect / Apple Saúde → app "Health Webhook"
// → servidor da pessoa). Converte o JSON que o app manda em operações para a fila do app.

const CODES = { 8: 'bike', 56: 'running', 79: 'walking', 70: 'strength', 74: 'swim', 73: 'swim', 83: 'yoga', 48: 'pilates', 36: 'hiit', 16: 'dance', 25: 'elliptical', 68: 'stair', 13: 'calisthenics', 9: 'bike' };

/** Tipo do Health Connect / Apple Saúde → tipo do app. */
export function mapExercise(t) {
  const s = String(CODES[t] || t || '').toLowerCase();
  if (/run|corr|treadmill/.test(s)) return 'corrida';
  if (/walk|hik|camin/.test(s)) return 'caminhada';
  if (/spin/.test(s)) return 'spinning';
  if (/bik|cycl/.test(s)) return 'bike';
  if (/swim|nata/.test(s)) return 'natacao';
  if (/weight|strength|muscul|functional_strength/.test(s)) return 'musculacao';
  if (/cross/.test(s)) return 'crossfit';
  if (/yoga|pilates/.test(s)) return 'yoga';
  if (/hiit|interval|calisthenic|boot|functional/.test(s)) return 'funcional';
  if (/danc|zumba/.test(s)) return 'danca';
  if (/ellip|stair|step/.test(s)) return 'eliptico';
  if (/box|martial|kick|fight/.test(s)) return 'luta';
  if (/stretch|flexib|mobil/.test(s)) return 'alongamento';
  if (/soccer|football|volley|tennis|basket|padel|badminton/.test(s)) return 'esporte';
  return 'outro';
}

const overlap = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));

/** JSON do Health Webhook → operações { tipo: 'treino' | 'passos' | 'apagar' }. */
export function healthOps(body) {
  const ops = [];
  if (!body || typeof body !== 'object') return ops;
  const kcalRecs = (body.active_calories || []).map((c) => ({ k: Number(c.calories) || 0, a: Date.parse(c.start_time), b: Date.parse(c.end_time) }));
  for (const e of (body.exercise || []).slice(0, 200)) {
    const a = Date.parse(e.start_time), b = Date.parse(e.end_time);
    if (!Number.isFinite(a)) continue;
    const minutos = Math.round((Number(e.duration_seconds) || (b - a) / 1000) / 60);
    if (!(minutos > 0)) continue;
    // Calorias ativas que caem dentro do treino (proporcional quando o registro passa da borda).
    let kcal = 0;
    for (const c of kcalRecs) { const o = overlap(a, b, c.a, c.b); if (o > 0 && c.b > c.a) kcal += c.k * (o / (c.b - c.a)); }
    ops.push({
      tipo: 'treino', id: String(e.metadata?.id || `${e.type}_${e.start_time}`), inicio: e.start_time,
      atividade: mapExercise(e.type), minutos, kcal: kcal ? Math.round(kcal) : null,
      distanciaKm: e.distance_meters ? Math.round(e.distance_meters / 100) / 10 : null,
      fcMedia: e.avg_heart_rate_bpm || null,
    });
  }
  const passos = (body.steps || []).slice(0, 5000)
    .map((s) => ({ id: String(s.metadata?.id || s.start_time), inicio: s.start_time, n: Math.round(Number(s.count) || 0) }))
    .filter((s) => s.n > 0 && s.inicio);
  if (passos.length) ops.push({ tipo: 'passos', lista: passos });
  for (const d of (body.deleted || []).slice(0, 500)) {
    if (d?.id && (d.type === 'exercise' || d.type === 'steps')) ops.push({ tipo: 'apagar', id: String(d.id), de: d.type });
  }
  return ops;
}

/** Data local (aaaa-mm-dd) de um horário ISO, no fuso do aparelho. */
export function localDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
