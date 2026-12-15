// Atividade física: registro manual e sincronização com o Strava
// (o Zepp, app do Amazfit, envia os treinos para o Strava automaticamente).

export const ACTIVITY_TYPES = {
  caminhada: { nome: 'Caminhada', met: 3.5, emoji: '🚶‍♀️' },
  corrida: { nome: 'Corrida', met: 9, emoji: '🏃‍♀️' },
  musculacao: { nome: 'Musculação', met: 5, emoji: '🏋️‍♀️' },
  bike: { nome: 'Bicicleta', met: 7, emoji: '🚴‍♀️' },
  natacao: { nome: 'Natação', met: 7, emoji: '🏊‍♀️' },
  funcional: { nome: 'Funcional / HIIT', met: 8, emoji: '🤸‍♀️' },
  danca: { nome: 'Dança', met: 5, emoji: '💃' },
  yoga: { nome: 'Yoga / pilates', met: 2.8, emoji: '🧘‍♀️' },
  spinning: { nome: 'Spinning', met: 8.5, emoji: '🚲' },
  crossfit: { nome: 'Crossfit', met: 8, emoji: '🏋️' },
  luta: { nome: 'Luta / boxe', met: 7.5, emoji: '🥊' },
  esporte: { nome: 'Esporte (vôlei, futebol, tênis…)', met: 6.5, emoji: '🏐' },
  eliptico: { nome: 'Elíptico / escada', met: 6, emoji: '🪜' },
  alongamento: { nome: 'Alongamento / mobilidade', met: 2.3, emoji: '🙆‍♀️' },
  outro: { nome: 'Outro', met: 5, emoji: '⚡' },
};

// Fração das calorias do exercício que volta para a meta do dia.
// O fator de atividade do perfil já conta parte do treino, por isso só metade.
export const EAT_BACK = 0.5;

export const INTENSITY = { leve: { nome: 'Leve', f: 0.75 }, moderada: { nome: 'Moderada', f: 1 }, intensa: { nome: 'Intensa', f: 1.3 } };

export function estimateKcal(tipo, minutos, pesoKg, intensidade = 'moderada') {
  const met = (ACTIVITY_TYPES[tipo] || ACTIVITY_TYPES.outro).met * (INTENSITY[intensidade]?.f || 1);
  return Math.round(met * (pesoKg || 65) * (minutos / 60));
}

export function activityBonus(day) {
  const kcal = (day?.atividades || []).reduce((a, x) => a + (x.kcal || 0), 0);
  return Math.round(kcal * EAT_BACK);
}

const STRAVA_TYPE = {
  Walk: 'caminhada', Hike: 'caminhada', Run: 'corrida', TrailRun: 'corrida', VirtualRun: 'corrida',
  WeightTraining: 'musculacao', Ride: 'bike', VirtualRide: 'bike', EBikeRide: 'bike', MountainBikeRide: 'bike',
  Swim: 'natacao', HighIntensityIntervalTraining: 'funcional', Crossfit: 'funcional', Workout: 'funcional',
  Yoga: 'yoga', Pilates: 'yoga', Dance: 'danca',
};

/** Converte uma atividade do Strava para o formato do app. */
export function fromStrava(a, pesoKg) {
  const tipo = STRAVA_TYPE[a.sport_type] || STRAVA_TYPE[a.type] || 'outro';
  const minutos = Math.round((a.moving_time || a.elapsed_time || 0) / 60);
  let kcal = a.calories;
  if (!kcal && a.kilojoules) kcal = a.kilojoules; // em bike, kJ de trabalho ≈ kcal gastas
  if (!kcal) kcal = estimateKcal(tipo, minutos, pesoKg);
  return {
    id: 'st' + a.id, stravaId: a.id, fonte: 'strava', tipo, nome: a.name || ACTIVITY_TYPES[tipo].nome,
    minutos, kcal: Math.round(kcal), distanciaKm: a.distance ? Math.round(a.distance / 100) / 10 : null,
    data: (a.start_date_local || a.start_date || '').slice(0, 10),
  };
}

// ---------- Strava ----------
const AUTH = 'https://www.strava.com/oauth/authorize';
const TOKEN = 'https://www.strava.com/oauth/token';
const API = 'https://www.strava.com/api/v3';

export function redirectUri() {
  return location.origin + location.pathname;
}

export function stravaAuthUrl(clientId) {
  const p = new URLSearchParams({ client_id: clientId, response_type: 'code', redirect_uri: redirectUri(), approval_prompt: 'auto', scope: 'activity:read_all' });
  return `${AUTH}?${p}`;
}

async function tokenRequest(cfg, params) {
  const body = new URLSearchParams({ client_id: cfg.clientId, client_secret: cfg.clientSecret, ...params });
  const res = await fetch(TOKEN, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message === 'Bad Request' ? 'Código do Strava inválido ou expirado. Tente conectar de novo.' : 'O Strava recusou a conexão. Confira o Client ID e o Client Secret.');
  return data;
}

/** Troca o código da volta do Strava pelos tokens. */
export async function stravaExchange(cfg, code) {
  const t = await tokenRequest(cfg, { code, grant_type: 'authorization_code' });
  return { ...cfg, accessToken: t.access_token, refreshToken: t.refresh_token, expiresAt: t.expires_at, atleta: t.athlete ? `${t.athlete.firstname || ''} ${t.athlete.lastname || ''}`.trim() : '' };
}

async function ensureToken(cfg) {
  if (cfg.accessToken && cfg.expiresAt * 1000 > Date.now() + 60000) return cfg;
  const t = await tokenRequest(cfg, { refresh_token: cfg.refreshToken, grant_type: 'refresh_token' });
  return { ...cfg, accessToken: t.access_token, refreshToken: t.refresh_token, expiresAt: t.expires_at };
}

async function api(cfg, path) {
  const res = await fetch(API + path, { headers: { Authorization: `Bearer ${cfg.accessToken}` } });
  if (res.status === 401) throw new Error('A conexão com o Strava expirou. Conecte de novo no Perfil.');
  if (res.status === 429) throw new Error('Muitas consultas ao Strava. Tente daqui a 15 minutos.');
  if (!res.ok) throw new Error('Erro ao falar com o Strava (' + res.status + ').');
  return res.json();
}

/**
 * Busca as atividades dos últimos `days` dias. knownIds: ids já importados (não busca detalhes de novo).
 * Devolve { cfg (tokens atualizados), activities }.
 */
export async function stravaSync(cfg, { days = 14, knownIds = new Set(), pesoKg } = {}) {
  cfg = await ensureToken(cfg);
  const after = Math.floor(Date.now() / 1000) - days * 86400;
  const list = await api(cfg, `/athlete/activities?after=${after}&per_page=60`);
  const out = [];
  for (const a of list) {
    if (knownIds.has(a.id)) continue;
    // As calorias só vêm no detalhe da atividade.
    let detail = a;
    try { detail = await api(cfg, `/activities/${a.id}`); } catch { detail = a; }
    out.push(fromStrava(detail, pesoKg));
  }
  return { cfg, activities: out };
}

// ---------- Nível de atividade pelos treinos registrados ----------
const ORDEM = ['sedentario', 'leve', 'moderado', 'intenso'];
const somaDia = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const diaAtivo = (d) => (d?.atividades || []).length > 0 || (d?.passos || 0) >= 8000;

/** Dias ativos por semana nas últimas 3 semanas (ou desde o primeiro treino, se for mais recente). */
export function ritmoTreinos(days, today) {
  const ini = somaDia(today, -20);
  const ativos = [];
  for (let d = ini; d <= today; d = somaDia(d, 1)) if (diaAtivo(days[d])) ativos.push(d);
  if (!ativos.length) return { porSemana: 0, semanas: 3, dias: 0 };
  const desde = ativos[0];
  const n = Math.max(7, (new Date(today) - new Date(desde)) / 864e5 + 1);
  return { porSemana: ativos.length / (n / 7), semanas: n / 7, dias: ativos.length };
}

/**
 * Nível que os treinos mostram. Só sobe depois de 2 semanas registrando (não muda por 1 treino).
 * Nunca fica abaixo do que ela marcou no perfil.
 */
export function nivelEfetivo(base, days, today) {
  const b = ORDEM.includes(base) ? base : base || 'leve';
  if (!ORDEM.includes(b)) return { nivel: b, subiu: false, ritmo: null };
  const r = ritmoTreinos(days, today);
  let pelo = 'sedentario';
  if (r.semanas >= 2) pelo = r.porSemana >= 6 ? 'intenso' : r.porSemana >= 3 ? 'moderado' : r.porSemana >= 1 ? 'leve' : 'sedentario';
  const nivel = ORDEM.indexOf(pelo) > ORDEM.indexOf(b) ? pelo : b;
  return { nivel, subiu: nivel !== b, ritmo: r };
}

/** Desafio de começo para quem está sedentária: metas pequenas que crescem. */
export function desafioComeco(days, today) {
  const ini = somaDia(today, -6);
  let ativos = 0, min = 0;
  for (let d = ini; d <= today; d = somaDia(d, 1)) {
    const x = days[d];
    if (diaAtivo(x)) ativos++;
    min += (x?.atividades || []).reduce((s, a) => s + (a.minutos || 0), 0);
  }
  const fase = ativos >= 3 && min >= 90 ? 3 : ativos >= 2 ? 2 : 1;
  const metas = {
    1: { titulo: 'Primeiro passo', texto: '2 caminhadas de 10 a 15 minutos nesta semana. Vale descer do ônibus antes, dar a volta no quarteirão, dançar na sala.', dias: 2 },
    2: { titulo: 'Pegando o ritmo', texto: '3 dias de 20 a 30 minutos nesta semana. Se puder, inclua um treino de força leve (agachamento, ponte, flexão na parede).', dias: 3 },
    3: { titulo: 'Virando hábito', texto: '3 a 4 dias de 30 minutos, com 2 de força. Seu plano já começa a acompanhar seus treinos.', dias: 4 },
  };
  return { ativos, minutos: min, fase, ...metas[fase] };
}
