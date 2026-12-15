// Health Connect direto, só dentro do app Android (Capacitor + plugin @capgo/capacitor-health).
// Lê treinos, passos e calorias que o Zepp (Amazfit) grava no Health Connect e transforma
// nas mesmas operações do relógio que o app já sabe aplicar (js/ops.js).
import { mapExercise } from './health.js';

const plugin = () => (globalThis.Capacitor?.isNativePlatform?.() ? globalThis.Capacitor.Plugins?.Health : null);

export const hcAvailable = () => !!plugin();
const READ = ['steps', 'calories', 'workouts'];

export async function hcConnect() {
  const H = plugin();
  if (!H) throw new Error('sem-app');
  const av = await H.isAvailable().catch(() => ({ available: false }));
  if (!av.available) throw new Error('sem-health-connect');
  await H.requestAuthorization({ read: READ, write: [] });
  return true;
}

/** Converte o retorno do plugin em operações { tipo: 'treino' | 'passos' }. Separado para testar. */
export function hcToOps(workouts = [], stepBuckets = []) {
  const ops = [];
  for (const w of workouts) {
    const minutos = Math.round((Number(w.duration) || (Date.parse(w.endDate) - Date.parse(w.startDate)) / 1000) / 60);
    if (!(minutos > 0) || !w.startDate) continue;
    ops.push({
      tipo: 'treino', id: 'hc_' + (w.platformId || `${w.workoutType}_${w.startDate}`), inicio: w.startDate,
      atividade: mapExercise(w.workoutType), minutos,
      kcal: w.totalEnergyBurned ? Math.round(w.totalEnergyBurned) : null,
      distanciaKm: w.totalDistance ? Math.round(w.totalDistance / 100) / 10 : null,
    });
  }
  const lista = stepBuckets.filter((s) => s.value > 0 && s.startDate)
    .map((s) => ({ id: 'hcdia_' + s.startDate.slice(0, 10), inicio: s.startDate, n: Math.round(s.value) }));
  if (lista.length) ops.push({ tipo: 'passos', lista });
  return ops;
}

export async function hcPull(dias = 14) {
  const H = plugin();
  if (!H) return [];
  const end = new Date();
  const start = new Date(end); start.setDate(start.getDate() - dias); start.setHours(0, 0, 0, 0);
  const range = { startDate: start.toISOString(), endDate: end.toISOString() };
  const [w, s] = await Promise.all([
    H.queryWorkouts({ ...range, limit: 200 }).catch(() => ({ workouts: [] })),
    H.queryAggregated({ ...range, dataType: 'steps', bucket: 'day', aggregation: 'sum' }).catch(() => ({ samples: [] })),
  ]);
  return hcToOps(w.workouts || [], s.samples || []);
}
