// Jejum intermitente: contador, metas por protocolo, fases e histórico.
// O contador guarda só o horário de início, então continua certo com o app fechado.

export const PROTOCOLOS = [
  { id: '12:12', horas: 12, nome: '12:12', desc: 'Para começar: basicamente o intervalo da noite.' },
  { id: '13:11', horas: 13, nome: '13:11', desc: 'Um passo além do 12:12.' },
  { id: '14:10', horas: 14, nome: '14:10', desc: 'Leve e fácil de manter.' },
  { id: '16:8', horas: 16, nome: '16:8', desc: 'O mais conhecido: 8 horas para comer.' },
  { id: '18:6', horas: 18, nome: '18:6', desc: 'Para quem já está acostumada.' },
  { id: '20:4', horas: 20, nome: '20:4', desc: 'Janela curta: só com orientação.' },
];

export const protocolo = (id) => PROTOCOLOS.find((p) => p.id === id) || null;

// Fases aproximadas: variam de pessoa para pessoa e com a última refeição.
export const FASES = [
  { de: 0, emoji: '🍽️', nome: 'Digestão', texto: 'O corpo ainda está usando a energia da última refeição.' },
  { de: 4, emoji: '📉', nome: 'Açúcar baixando', texto: 'A glicose e a insulina voltam ao normal.' },
  { de: 8, emoji: '🔄', nome: 'Usando reservas', texto: 'O corpo começa a buscar energia no estoque do fígado.' },
  { de: 12, emoji: '🔥', nome: 'Mais gordura como energia', texto: 'Com o estoque do fígado mais baixo, a gordura ganha espaço como combustível.' },
  { de: 18, emoji: '🧘', nome: 'Jejum longo', texto: 'Beba água e preste atenção no corpo: tontura ou fraqueza são sinal para comer.' },
];

export function faseDoJejum(horas) {
  let f = FASES[0];
  for (const x of FASES) if (horas >= x.de) f = x;
  return f;
}

const H = 3600e3;

/** Situação do jejum em andamento (ou null se não houver). */
export function estadoJejum(j, agora = Date.now()) {
  if (!j?.inicio) return null;
  const ini = new Date(j.inicio).getTime();
  const metaH = Number(j.metaH) || 16;
  const decorrido = Math.max(0, agora - ini);
  const meta = metaH * H;
  return {
    inicio: ini,
    fim: ini + meta,
    metaH,
    decorrido,
    restante: Math.max(0, meta - decorrido),
    pct: Math.min(100, (decorrido / meta) * 100),
    batida: decorrido >= meta,
    horas: decorrido / H,
    fase: faseDoJejum(decorrido / H),
  };
}

/** "5:07:09" (horas sem limite de 24). */
export function relogio(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** "16 h 05 min" */
export function duracao(ms) {
  const min = Math.round(Math.max(0, ms) / 60e3);
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')} min` : ''}` : `${m} min`;
}

/** Encerra o jejum e devolve o registro para o histórico. */
export function encerrar(j, agora = Date.now()) {
  const e = estadoJejum(j, agora);
  if (!e) return null;
  return { inicio: new Date(e.inicio).toISOString(), fim: new Date(agora).toISOString(), metaH: e.metaH, horas: Math.round(e.horas * 10) / 10, batida: e.batida };
}

/**
 * Jejum que já terminou, lançado depois (início e fim digitados).
 * Devolve { erro } ou { reg } no mesmo formato de encerrar().
 */
export function jejumFeito(inicioMs, fimMs, metaH, historico = [], agora = Date.now()) {
  if (!Number.isFinite(inicioMs) || !Number.isFinite(fimMs)) return { erro: 'Confira as datas e horas.' };
  if (fimMs <= inicioMs) return { erro: 'O fim precisa ser depois do começo.' };
  if (fimMs > agora + 60e3) return { erro: 'O fim ainda não chegou. Se o jejum está rolando, use "Comecei antes".' };
  const horas = (fimMs - inicioMs) / H;
  if (horas > 72) return { erro: 'Mais de 72 horas? Confira as datas.' };
  const bate = historico.find((x) => new Date(x.inicio).getTime() < fimMs && new Date(x.fim).getTime() > inicioMs);
  if (bate) return { erro: 'Já tem um jejum registrado nesse horário.' };
  const meta = Number(metaH) || 16;
  return { reg: { inicio: new Date(inicioMs).toISOString(), fim: new Date(fimMs).toISOString(), metaH: meta, horas: Math.round(horas * 10) / 10, batida: horas >= meta, manual: true } };
}

/** Resumo dos últimos 7 dias (pela data em que o jejum terminou). */
export function resumoJejum(historico = [], agora = Date.now()) {
  const desde = agora - 7 * 24 * H;
  const sem = historico.filter((x) => new Date(x.fim).getTime() >= desde);
  const media = sem.length ? sem.reduce((s, x) => s + (x.horas || 0), 0) / sem.length : 0;
  const maior = historico.reduce((m, x) => Math.max(m, x.horas || 0), 0);
  // Sequência: jejuns seguidos (do mais recente para trás) que bateram a meta.
  let seq = 0;
  for (const x of [...historico].sort((a, b) => b.fim.localeCompare(a.fim))) { if (x.batida) seq++; else break; }
  return { semana: sem.length, metasSemana: sem.filter((x) => x.batida).length, media, maior, seq };
}

/** Quando o jejum pede mais cuidado. Devolve textos de atenção. */
export function cuidadosJejum({ caneta = false, objetivo = '', idade = null } = {}) {
  const t = [];
  if (caneta) t.push('Você usa caneta (GLP-1): a fome já fica menor. Jejum junto pode fazer faltar proteína e energia. Combine antes com seu médico.');
  if (/ganhar|massa|hipertrofia/i.test(objetivo)) t.push('Para ganhar massa, janelas curtas dificultam bater a proteína do dia. Prefira 12:12 a 14:10.');
  if (idade != null && idade < 18) t.push('Abaixo de 18 anos, jejum não é indicado.');
  return t;
}

const ics = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Evento de calendário com alarme na hora que o jejum termina (funciona com o app fechado). */
export function icsDoJejum(e, agora = Date.now()) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nutri de Bolso//Jejum//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:jejum-${e.inicio}@nutri-de-bolso`,
    `DTSTAMP:${ics(agora)}`,
    `DTSTART:${ics(e.fim)}`,
    `DTEND:${ics(e.fim + 15 * 60e3)}`,
    `SUMMARY:Fim do jejum (${e.metaH} h) ⏱️`,
    'DESCRIPTION:Meta do jejum batida! Abra o Nutri de Bolso para encerrar.',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Fim do jejum', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

// ---------- Aviso de fim do jejum ----------
const ID_NOTIF = 7002;
const TITULO = 'Jejum concluído! ⏱️';
const nativo = () => globalThis.Capacitor?.Plugins?.LocalNotifications;

/** Agenda (ou cancela, com e = null) o aviso do fim. No app Android toca mesmo com o app fechado. */
export async function agendarAviso(e) {
  const LN = nativo();
  if (!LN) return 'navegador';
  try {
    await LN.cancel({ notifications: [{ id: ID_NOTIF }] });
    if (e && !e.batida) {
      await LN.requestPermissions?.();
      await LN.schedule({ notifications: [{ id: ID_NOTIF, title: TITULO, body: `Você completou ${e.metaH} horas. Toque para encerrar.`, extra: { rota: 'jejum' }, schedule: { at: new Date(e.fim), allowWhileIdle: true } }] });
    }
    return 'agendado';
  } catch { return 'erro'; }
}

/** Com o app aberto (site e iPhone): avisa uma vez quando a meta é batida. */
export async function avisarSeBateu(j, store = localStorage, agora = Date.now()) {
  const e = estadoJejum(j, agora);
  if (!e?.batida) return false;
  const chave = String(e.inicio);
  if (store.getItem('nutri:jejum-avisado') === chave) return false;
  store.setItem('nutri:jejum-avisado', chave);
  if (!nativo() && globalThis.Notification?.permission === 'granted') {
    try {
      const reg = await navigator.serviceWorker?.ready;
      if (reg) await reg.showNotification(TITULO, { body: `Você completou ${e.metaH} horas.`, icon: 'icon-192.png', badge: 'favicon.png', tag: 'jejum', data: { rota: 'jejum' } });
    } catch {}
  }
  try { navigator.vibrate?.([300, 150, 300]); } catch {}
  return true;
}
