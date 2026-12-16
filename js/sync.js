// Sincroniza os dados com o servidor da própria pessoa (Cloudflare), para o
// conector do Claude enxergar e ajustar o app. Endereço e senha ficam só aqui.
import { applyOps } from './ops.js';

const CFG = 'nutri:sync';

export function syncConfig() {
  try { return JSON.parse(localStorage.getItem(CFG)) || null; } catch { return null; }
}
export function setSyncConfig(cfg) {
  if (cfg) localStorage.setItem(CFG, JSON.stringify(cfg)); else localStorage.removeItem(CFG);
}

// O servidor não precisa do segredo do Strava nem da conversa do chat pago.
const LOCAL_ONLY = ['strava', 'chat'];
function outgoing(state) {
  const o = { ...state };
  for (const k of LOCAL_ONLY) delete o[k];
  if (state.strava) o.strava = { clientId: state.strava.clientId };
  return o;
}

function endpoint(cfg) { return cfg.url.replace(/\/+$/, '') + '/api/sync'; }

async function call(cfg, method, body) {
  const res = await fetch(endpoint(cfg), {
    method,
    headers: { authorization: `Bearer ${cfg.token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw new Error('Senha de sincronização errada.');
  if (!res.ok) throw new Error(`Servidor respondeu ${res.status}.`);
  return res.json();
}

/**
 * Puxa do servidor, aplica o que o Claude mudou e envia o estado atualizado.
 * Devolve { state, aplicadas: [textos], trocou: bool }.
 */
export async function syncNow(cfg, state) {
  const remote = await call(cfg, 'GET');
  let trocou = false;
  // Outro aparelho salvou depois: fica com a versão do servidor.
  if (remote.estado && (remote.atualizadoEm || '') > (state.atualizadoEm || '')) {
    const keep = Object.fromEntries(LOCAL_ONLY.map((k) => [k, state[k]]));
    state = { ...remote.estado, ...keep };
    trocou = true;
  }
  const aplicadas = applyOps(state, remote.ops || []);
  state.atualizadoEm = new Date().toISOString();
  await call(cfg, 'PUT', { estado: outgoing(state), atualizadoEm: state.atualizadoEm, opsAplicadas: (remote.ops || []).map((o) => o.id) });
  return { state, aplicadas, trocou, papel: remote.papel || null };
}

export async function pushState(cfg, state) {
  return call(cfg, 'PUT', { estado: outgoing(state), atualizadoEm: state.atualizadoEm, opsAplicadas: [] });
}
