// Operações vindas do conector do Claude. O servidor guarda numa fila; o app aplica
// no estado local (que é o mais atual) e avisa o servidor que aplicou.
import { applyProposal } from './chatcoach.js';
import { emptyDay } from './snapshot.js';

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
  if (op.tipo === 'proposta') {
    applyProposal(state, op.proposta);
    return op.proposta.texto;
  }
  return '';
}

export function applyOps(state, ops) {
  return ops.map((o) => applyOp(state, o.op)).filter(Boolean);
}
