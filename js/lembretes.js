// Lembrete do check-in semanal: dia da semana + hora escolhidos pela pessoa.
// No navegador o aviso é "o melhor possível" (app aberto, ou sincronização periódica do Chrome
// quando o app está instalado). No app Android o aviso é agendado de verdade pelo sistema.
export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const at = (d, hora) => { const [h, m] = String(hora || '08:00').split(':').map(Number); const x = new Date(d); x.setHours(h || 0, m || 0, 0, 0); return x; };
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Última vez (antes de agora) em que o check-in estava marcado. */
export function lastOccurrence(cfg, now = new Date()) {
  const x = at(now, cfg.hora);
  x.setDate(x.getDate() - ((x.getDay() - Number(cfg.dia) + 7) % 7));
  if (x > now) x.setDate(x.getDate() - 7);
  return x;
}

export function nextOccurrence(cfg, now = new Date()) {
  const x = lastOccurrence(cfg, now);
  x.setDate(x.getDate() + 7);
  return x;
}

/** Está na hora do check-in e ele ainda não foi feito desde o dia marcado (vale por 3 dias). */
export function checkinDue(cfg, checkins = [], now = new Date()) {
  if (!cfg || cfg.dia == null || cfg.dia === '') return false;
  const last = lastOccurrence(cfg, now);
  if (now - last > 3 * 864e5) return false;
  const desde = ymd(last);
  return !checkins.some((c) => c.data >= desde);
}

export function occurrenceKey(cfg, now = new Date()) { return ymd(lastOccurrence(cfg, now)); }

export function describe(cfg) {
  return cfg && cfg.dia !== '' && cfg.dia != null ? `${DIAS[cfg.dia]}, às ${cfg.hora || '08:00'}` : '';
}

// ---------- parte do navegador / app ----------
const TITLE = 'Hora do check-in 📏';
const BODY = 'Leva 1 minuto: peso, energia, fome e sono. Toque para abrir.';

function nativeNotif() { return globalThis.Capacitor?.Plugins?.LocalNotifications; }

/** Guarda o agendamento onde o service worker consegue ler e agenda no app Android, se for o caso. */
export async function syncReminders(cfg, checkins = []) {
  const on = !!(cfg && cfg.ativo && cfg.dia !== '' && cfg.dia != null);
  try {
    const c = await caches.open('nutri-lembretes');
    await c.put('lembretes.json', new Response(JSON.stringify({ cfg: on ? cfg : null, feitos: checkins.map((x) => x.data).sort().slice(-3) })));
  } catch {}
  const LN = nativeNotif();
  if (LN) {
    try {
      await LN.cancel({ notifications: [{ id: 7001 }] });
      if (on) {
        const [hour, minute] = String(cfg.hora || '08:00').split(':').map(Number);
        await LN.schedule({ notifications: [{ id: 7001, title: TITLE, body: BODY, extra: { rota: 'evolucao' }, schedule: { on: { weekday: Number(cfg.dia) + 1, hour, minute }, allowWhileIdle: true } }] });
      }
    } catch {}
    return;
  }
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (on && reg?.periodicSync) await reg.periodicSync.register('nutri-lembrete', { minInterval: 6 * 3600e3 });
    else if (reg?.periodicSync) await reg.periodicSync.unregister('nutri-lembrete');
  } catch {}
}

export async function askPermission() {
  const LN = nativeNotif();
  if (LN) { try { const r = await LN.requestPermissions(); return r.display === 'granted'; } catch { return false; } }
  if (!('Notification' in globalThis)) return false;
  if (Notification.permission === 'granted') return true;
  return (await Notification.requestPermission()) === 'granted';
}

export function permissionState() {
  if (nativeNotif()) return 'app';
  if (!('Notification' in globalThis)) return 'sem-suporte';
  return Notification.permission;
}

/** Com o app aberto: mostra a notificação uma vez por check-in marcado. */
export async function tick(cfg, checkins, store = localStorage) {
  if (nativeNotif() || !cfg?.ativo || !checkinDue(cfg, checkins)) return;
  const key = occurrenceKey(cfg);
  if (store.getItem('nutri:lembrete-avisado') === key) return;
  store.setItem('nutri:lembrete-avisado', key);
  if (globalThis.Notification?.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg) await reg.showNotification(TITLE, { body: BODY, icon: 'icon-192.png', badge: 'favicon.png', tag: 'checkin', data: { rota: 'evolucao' } });
  } catch {}
}
