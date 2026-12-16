// Sincroniza os dados com o servidor da própria pessoa (Cloudflare), para o
// conector do Claude enxergar e ajustar o app. Endereço e senha ficam só aqui.
import { applyOps } from './ops.js';
import { estadoMinimo, mesclarMinimo } from './privacidade.js';

const CFG = 'nutri:sync';

export function syncConfig() {
  try { return JSON.parse(localStorage.getItem(CFG)) || null; } catch { return null; }
}
export function setSyncConfig(cfg) {
  if (cfg) localStorage.setItem(CFG, JSON.stringify(cfg)); else localStorage.removeItem(CFG);
}

// O servidor não precisa do segredo do Strava nem da conversa do chat pago.
// Exames de sangue são dado de saúde sensível (LGPD): ficam SÓ no aparelho, para todo mundo.
export const LOCAL_ONLY = ['strava', 'chat', 'exames'];
function outgoing(state, cfg) {
  // Pessoa convidada: só o mínimo vai para o servidor de quem convidou (js/privacidade.js).
  if (cfg?.papel === 'convidada') return estadoMinimo(state);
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
    if (remote.papel === 'convidada' || cfg.papel === 'convidada') state = mesclarMinimo(state, remote.estado);
    else {
      const keep = Object.fromEntries(LOCAL_ONLY.map((k) => [k, state[k]]));
      state = { ...remote.estado, ...keep };
    }
    trocou = true;
  }
  const aplicadas = applyOps(state, remote.ops || []);
  state.atualizadoEm = new Date().toISOString();
  await call(cfg, 'PUT', { estado: outgoing(state, { ...cfg, papel: remote.papel || cfg.papel }), atualizadoEm: state.atualizadoEm, opsAplicadas: (remote.ops || []).map((o) => o.id) });
  return { state, aplicadas, trocou, papel: remote.papel || null };
}

export async function pushState(cfg, state) {
  return call(cfg, 'PUT', { estado: outgoing(state, cfg), atualizadoEm: state.atualizadoEm, opsAplicadas: [] });
}

/** Pessoa convidada apaga a conta e os dados dela no servidor de quem convidou. */
export async function apagarMinhaConta(cfg) {
  const res = await fetch(cfg.url.replace(/\/+$/, '') + '/api/minha-conta', { method: 'DELETE', headers: { authorization: `Bearer ${cfg.token}` } });
  if (res.status === 401) return true; // já não existia
  if (!res.ok) throw new Error(`Servidor respondeu ${res.status}.`);
  return true;
}
