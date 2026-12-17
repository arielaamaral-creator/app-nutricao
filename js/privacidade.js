// Pessoas que conectam o nutri à IA: só o mínimo que o nutri precisa vai para o servidor,
// e lá fica trancado (servidor/src/cofre.js): só o nome é legível para quem cuida do servidor.
// Usado no app (antes de enviar) e no servidor (ao gravar), para valer mesmo com app antigo.
//
// VAI: nome, sexo, nascimento, altura, objetivo e nível de atividade; o peso e o % de gordura
// da última avaliação (sem dobras nem medidas); pesos dos check-ins das últimas 4 semanas;
// os últimos 7 dias (refeições, água, treinos sem foto); plano, combinados, alimentos que
// não come, alergias/restrições, suplementos, receitas próprias e anotações do nutri.
// NÃO VAI: fotos (perfil, corpo, treino), dobras, circunferências, ciclo menstrual, sintomas,
// caneta/remédios (só se a pessoa ligar "compartilharSaude"), livros de receitas, lembretes,
// lista de compras, Strava/relógio e conversas.

import { evaluate } from './calc.js';

export const DIAS_MANDADOS = 7;
const SEMANAS_PESO = 4;

const isoMenos = (hoje, dias) => { const d = new Date(hoje + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - dias); return d.toISOString().slice(0, 10); };
const PERFIL = ['nome', 'sexo', 'nascimento', 'altura', 'atividade', 'objetivo', 'objetivos', 'atividadeAuto', 'pais'];
const TOPO = ['termos', 'excluded', 'customFoods', 'plan', 'prefs', 'nutriNotas', 'suplementos', 'receitas', 'paisAjuste', 'atualizadoEm'];
// Check-in: peso e notas de 1 a 10 (sem o texto livre).
const CHECKIN = ['id', 'data', 'peso', 'escala', 'adesao', 'agua', 'exercicio', 'sono', 'estresse', 'energia', 'fome', 'semana'];
const DIA_FORA = ['sintomas', 'sintomasCaneta', 'fotos'];

function diaMinimo(d) {
  const o = { ...d };
  for (const k of DIA_FORA) delete o[k];
  if (o.atividades) o.atividades = o.atividades.map(({ foto, ...a }) => a);
  return o;
}

/**
 * Versão reduzida do estado de uma pessoa convidada. O % de gordura vai já calculado,
 * para o servidor chegar nas mesmas metas sem receber dobras e medidas.
 */
export function estadoMinimo(state, { hoje = new Date().toISOString().slice(0, 10) } = {}) {
  const out = {};
  for (const k of TOPO) if (state[k] !== undefined) out[k] = state[k];
  if (out.prefs) { const { claudeProjeto, ...p } = out.prefs; out.prefs = p; }
  out.profile = Object.fromEntries(PERFIL.filter((k) => state.profile?.[k] !== undefined).map((k) => [k, state.profile[k]]));
  const q = state.questionario;
  if (q) out.questionario = { alergias: q.alergias, restricoes: q.restricoes, naoGostaIds: q.naoGostaIds, naoGosta: q.naoGosta, sabor: q.sabor, jantarLanche: q.jantarLanche, respondido: q.respondido };
  // Avaliação: só data, peso e % de gordura (já calculado no aparelho).
  const ult = [...(state.assessments || [])].sort((a, b) => String(a.data).localeCompare(String(b.data))).pop();
  if (ult) {
    let pct = ult.gorduraPct;
    if (!(pct > 0)) { try { pct = evaluate(state.profile || {}, ult).percGordura; } catch { pct = null; } }
    out.assessments = [{ id: ult.id, data: ult.data, peso: ult.peso, ...(ult.altura ? { altura: ult.altura } : {}), protocolo: 'nenhum', ...(pct > 0 ? { gorduraPct: Math.round(pct * 10) / 10 } : {}) }];
  } else out.assessments = [];
  const desde = isoMenos(hoje, SEMANAS_PESO * 7);
  out.checkins = (state.checkins || []).filter((c) => String(c.data) >= desde)
    .map((c) => Object.fromEntries(CHECKIN.filter((k) => c[k] !== undefined).map((k) => [k, c[k]])));
  const desdeDia = isoMenos(hoje, DIAS_MANDADOS - 1);
  out.days = Object.fromEntries(Object.entries(state.days || {}).filter(([d]) => d >= desdeDia).map(([d, v]) => [d, diaMinimo(v)]));
  if (state.prefs?.compartilharSaude) {
    if (state.caneta) out.caneta = state.caneta;
    if (state.ciclo) out.ciclo = { registros: (state.ciclo.registros || []).slice(-3) };
    for (const [d, v] of Object.entries(state.days || {})) {
      if (!out.days[d]) continue;
      if (v.sintomas) out.days[d].sintomas = v.sintomas;
      if (v.sintomasCaneta) out.days[d].sintomasCaneta = v.sintomasCaneta;
    }
  }
  return out;
}

/** Junta no aparelho o que veio do servidor (outro aparelho da pessoa) sem perder o que só fica no aparelho. */
export function mesclarMinimo(local, remoto) {
  const out = { ...local };
  for (const k of ['excluded', 'customFoods', 'plan', 'nutriNotas', 'suplementos', 'receitas']) if (remoto[k] !== undefined) out[k] = remoto[k];
  if (remoto.prefs) out.prefs = { ...remoto.prefs, ...(local.prefs?.claudeProjeto ? { claudeProjeto: local.prefs.claudeProjeto } : {}) };
  if (remoto.questionario) out.questionario = { ...(local.questionario || {}), ...remoto.questionario };
  out.profile = { ...(local.profile || {}), ...(remoto.profile || {}) };
  const ids = new Set((local.checkins || []).map((c) => c.id || c.data));
  out.checkins = [...(local.checkins || []), ...(remoto.checkins || []).filter((c) => !ids.has(c.id || c.data))];
  out.days = { ...(local.days || {}) };
  for (const [d, r] of Object.entries(remoto.days || {})) {
    const l = local.days?.[d] || {};
    const fotos = Object.fromEntries((l.atividades || []).filter((a) => a.foto).map((a) => [a.id, a.foto]));
    out.days[d] = { ...l, ...r, ...(r.atividades ? { atividades: r.atividades.map((a) => (fotos[a.id] ? { ...a, foto: fotos[a.id] } : a)) } : {}) };
  }
  if (remoto.atualizadoEm) out.atualizadoEm = remoto.atualizadoEm;
  return out;
}
