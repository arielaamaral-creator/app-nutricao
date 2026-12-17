// Operações vindas do conector do Claude. O servidor guarda numa fila; o app aplica
// no estado local (que é o mais atual) e avisa o servidor que aplicou.
import { applyProposal } from './chatcoach.js';
import { emptyDay } from './snapshot.js';
import { localDate } from './health.js';
import { ACTIVITY_TYPES, estimateKcal } from './activity.js';
import { FOCOS } from './exames.js';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Aplica uma operação no estado. Devolve um texto curto do que mudou. */
export function applyOp(state, op) {
  if (op.tipo === 'nota') {
    state.nutriNotas = [...(state.nutriNotas || []), { data: op.data, texto: op.texto }];
    return `Anotação: ${op.texto}`;
  }
  if (op.tipo === 'agua') {
    state.days ||= {};
    const d = (state.days[op.data] ||= emptyDay(op.data));
    d.agua = Math.max(0, (d.agua || 0) + op.ml);
    return `Água: +${op.ml} ml`;
  }
  if (op.tipo === 'peso') {
    state.checkins = [...(state.checkins || []), { id: uid(), data: op.data, peso: op.kg, obs: 'Pelo Claude' }];
    return `Peso: ${String(op.kg).replace('.', ',')} kg`;
  }
  if (op.tipo === 'plano') {
    state.plan = op.plano;
    return `Plano novo com ${op.plano.refeicoes.length} refeições e até ${Math.max(...op.plano.refeicoes.map((r) => r.opcoes.length))} opções em cada`;
  }
  if (op.tipo === 'opcao') {
    const m = state.plan?.refeicoes?.find((r) => r.id === op.refeicao);
    if (!m) return '';
    const o = { id: m.opcoes[op.numero - 1]?.id || uid(), nome: op.nome, itens: op.itens };
    if (op.numero >= 1 && op.numero <= m.opcoes.length) m.opcoes[op.numero - 1] = o; else m.opcoes.push(o);
    return `${m.nome}: ${op.nome}`;
  }
  // Do relógio (Health Connect / Apple Saúde pelo app Health Webhook).
  if (op.tipo === 'treino') {
    state.days ||= {};
    const data = localDate(op.inicio);
    for (const d of Object.values(state.days)) if (d.atividades?.some((x) => x.hcId === op.id)) d.atividades = d.atividades.filter((x) => x.hcId !== op.id);
    const d = (state.days[data] ||= emptyDay(data));
    const peso = [...(state.checkins || []), ...(state.assessments || [])].sort((a, b) => (a.data < b.data ? -1 : 1)).pop()?.peso;
    const t = ACTIVITY_TYPES[op.atividade] ? op.atividade : 'outro';
    const kcal = op.kcal ?? estimateKcal(t, op.minutos, peso);
    d.atividades = [...(d.atividades || []), { id: uid(), hcId: op.id, fonte: 'relogio', tipo: t, nome: ACTIVITY_TYPES[t].nome, minutos: op.minutos, kcal, distanciaKm: op.distanciaKm || undefined }];
    return `Treino do relógio: ${ACTIVITY_TYPES[t].nome}, ${op.minutos} min`;
  }
  if (op.tipo === 'passos') {
    state.days ||= {};
    const mexidos = new Set();
    for (const r of op.lista || []) {
      const data = localDate(r.inicio);
      const d = (state.days[data] ||= emptyDay(data));
      d.passosRelogio = { ...(d.passosRelogio || {}), [r.id]: r.n };
      mexidos.add(data);
    }
    for (const data of mexidos) { const d = state.days[data]; d.passos = Object.values(d.passosRelogio).reduce((a, b) => a + b, 0); }
    return mexidos.size ? `Passos do relógio atualizados` : '';
  }
  if (op.tipo === 'apagar') {
    for (const d of Object.values(state.days || {})) {
      if (op.de === 'exercise') d.atividades = (d.atividades || []).filter((x) => x.hcId !== op.id);
      if (op.de === 'steps' && d.passosRelogio?.[op.id] != null) { delete d.passosRelogio[op.id]; d.passos = Object.values(d.passosRelogio).reduce((a, b) => a + b, 0); }
    }
    return '';
  }
  // Nutri na IA leu um exame na conversa: chega só o foco (ex.: ferro), sem valores. Fica no aparelho.
  if (op.tipo === 'foco') {
    const focos = (op.focos || []).filter((id) => FOCOS[id]);
    state.exames ||= { lista: [], ativo: true };
    if (!focos.length) { delete state.exames.ia; return 'Foco do exame combinado com o nutri tirado'; }
    state.exames.ia = { focos, data: op.data };
    if (state.exames.ativo === false) state.exames.ativo = true;
    return `Cardápio com mais alimentos para: ${focos.map((id) => FOCOS[id].nome).join(', ')}`;
  }
  if (op.tipo === 'proposta') {
    applyProposal(state, op.proposta);
    return op.proposta.texto;
  }
  return '';
}

export function applyOps(state, ops) {
  return ops.map((o) => applyOp(state, o.op)).filter(Boolean);
}
