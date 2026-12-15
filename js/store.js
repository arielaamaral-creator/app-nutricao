// Dados ficam só neste aparelho (localStorage). Use o backup no Perfil para guardar uma cópia.
const KEY = 'nutri:v1';
const DEMO_KEY = 'nutri:demo';
const MODE_KEY = 'nutri:modo';

// No modo exemplo, os dados fictícios ficam numa chave separada e os seus não são tocados.
export const isDemo = () => localStorage.getItem(MODE_KEY) === 'exemplo';
const activeKey = () => (isDemo() ? DEMO_KEY : KEY);

export function enterDemo(demoState) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(demoState));
  localStorage.setItem(MODE_KEY, 'exemplo');
}

export function exitDemo() {
  localStorage.removeItem(DEMO_KEY);
  localStorage.removeItem(MODE_KEY);
}

const EMPTY = () => ({
  profile: { nome: '', sexo: '', nascimento: '', altura: '', atividade: 'leve', objetivo: 'manter' },
  assessments: [],
  checkins: [],
  days: {},
  excluded: [],
  customFoods: [],
  plan: { ativo: false, refeicoes: [] },
  receitas: [],
  compras: { chave: '', marcados: [] },
});

export function load() {
  try {
    const raw = localStorage.getItem(activeKey());
    if (!raw) return EMPTY();
    return { ...EMPTY(), ...JSON.parse(raw) };
  } catch {
    return EMPTY();
  }
}

export function save(state) {
  state.atualizadoEm = new Date().toISOString();
  localStorage.setItem(activeKey(), JSON.stringify(state));
  if (typeof window !== 'undefined' && !isDemo()) window.dispatchEvent(new Event('nutri:salvo'));
}

export function exportJson(state) {
  // O backup não leva o segredo nem os tokens do Strava.
  const strava = state.strava ? { clientId: state.strava.clientId } : undefined;
  return JSON.stringify({ app: 'app-nutricao', versao: 1, exportadoEm: new Date().toISOString(), ...state, strava }, null, 2);
}

export function importJson(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !data.profile) throw new Error('Arquivo de backup inválido.');
  const { app, versao, exportadoEm, ...rest } = data;
  return { ...EMPTY(), ...rest };
}

export function reset() {
  localStorage.removeItem(activeKey());
  return EMPTY();
}

export function todayStr(d = new Date()) {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}
