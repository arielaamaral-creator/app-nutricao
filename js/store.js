// Dados ficam só neste aparelho (localStorage). Use o backup no Perfil para guardar uma cópia.
const KEY = 'nutri:v1';

const EMPTY = () => ({
  profile: { nome: '', sexo: '', nascimento: '', altura: '', atividade: 'leve', objetivo: 'manter' },
  assessments: [],
  checkins: [],
  days: {},
  excluded: [],
  customFoods: [],
  plan: { ativo: false, refeicoes: [] },
  compras: { chave: '', marcados: [] },
});

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY();
    return { ...EMPTY(), ...JSON.parse(raw) };
  } catch {
    return EMPTY();
  }
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function exportJson(state) {
  return JSON.stringify({ app: 'app-nutricao', versao: 1, exportadoEm: new Date().toISOString(), ...state }, null, 2);
}

export function importJson(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !data.profile) throw new Error('Arquivo de backup inválido.');
  const { app, versao, exportadoEm, ...rest } = data;
  return { ...EMPTY(), ...rest };
}

export function reset() {
  localStorage.removeItem(KEY);
  return EMPTY();
}

export function todayStr(d = new Date()) {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}
