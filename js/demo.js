// Dados fictícios para conhecer o app sem preencher nada.
import { evaluate, dailyTargets } from './calc.js';
import { planDay } from './menu.js';

function shift(date, n) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

let seq = 0;
const id = () => 'demo' + (++seq);

export function buildDemo(today) {
  seq = 0;
  const profile = { nome: 'Exemplo', sexo: 'F', nascimento: '1992-03-20', altura: 165, atividade: 'moderado', objetivo: 'perder' };
  // Três avaliações mensais com perda de gordura gradual.
  const assessments = [
    { d: -84, peso: 71.4, dobras: { triceps: 26, suprailiaca: 22, coxa: 32 }, circ: { pescoco: 32.5, braco: 29.5, cintura: 80, abdomen: 86, quadril: 103, coxa: 59 } },
    { d: -56, peso: 70.1, dobras: { triceps: 24.5, suprailiaca: 20, coxa: 30.5 }, circ: { pescoco: 32.5, braco: 29, cintura: 78.5, abdomen: 84, quadril: 102, coxa: 58.5 } },
    { d: -28, peso: 69.0, dobras: { triceps: 23, suprailiaca: 18.5, coxa: 29 }, circ: { pescoco: 32, braco: 28.5, cintura: 77, abdomen: 82.5, quadril: 101, coxa: 58 } },
  ].map((a) => ({ id: id(), data: shift(today, a.d), peso: a.peso, altura: 165, protocolo: 'jp3', dobras: a.dobras, circ: a.circ }));

  // Check-ins semanais nas últimas 11 semanas.
  const checkins = [];
  for (let w = 11; w >= 1; w--) {
    checkins.push({
      id: id(), data: shift(today, -7 * w + 2), peso: Math.round((71.6 - (11 - w) * 0.3 + (w % 3 === 0 ? 0.2 : 0)) * 10) / 10,
      adesao: [4, 3, 5, 4, 4][w % 5], energia: [3, 4, 4, 5, 3][w % 5], fome: [3, 2, 3, 2, 4][w % 5], sono: [3, 4, 3, 4, 5][w % 5],
      obs: w === 6 ? 'Semana com aniversário, comi fora duas vezes.' : '',
    });
  }

  // Últimos 14 dias com água, sono e refeições marcadas.
  const ev = evaluate(profile, assessments[assessments.length - 1]);
  const days = {};
  for (let i = 14; i >= 1; i--) {
    const date = shift(today, -i);
    const tipo = [1, 3, 5].includes(new Date(date + 'T12:00:00Z').getUTCDay()) ? 'treino' : 'normal';
    const day = { date, tipo, meals: {}, overrides: {}, extras: [], planChoice: {}, agua: [2500, 2000, 2750, 1750, 2500, 3000, 2250][i % 7], sono: [4, 3, 4, 5, 3][i % 5], estresse: [2, 3, 2, 4, 2][i % 5], horasSono: [7, 6.5, 7.5, 8, 6][i % 5] };
    const t = dailyTargets(ev, profile.objetivo, tipo);
    const plan = planDay(t, day);
    plan.meals.forEach((m, k) => {
      if (i % 4 === 0 && k === 4) day.meals[m.meal.id] = { status: 'fora', outKcal: 700, eaten: { kcal: 700, p: 35, c: 80, f: 25 } };
      else if (i % 5 === 0 && k === 1) day.meals[m.meal.id] = { status: 'pulada', eaten: { kcal: 0, p: 0, c: 0, f: 0 } };
      else day.meals[m.meal.id] = { status: 'feita', eaten: m.plan.total, plan: m.plan };
    });
    if (i % 6 === 0) day.extras.push({ id: id(), nome: 'Vinho (taça 150 ml)', tipo: 'bebida', kcal: 125, p: 0.1, c: 4, f: 0 });
    days[date] = day;
  }

  // Um plano próprio de exemplo (desligado: o Hoje mostra o cardápio automático).
  const opt = (nome, itens) => ({ id: id(), nome, itens: itens.map(([foodId, g]) => ({ foodId, g })) });
  const plan = {
    ativo: false,
    refeicoes: [
      { id: id(), nome: 'Café da manhã', hora: '07:00', opcoes: [
        opt('Pão com ovo', [['paoFrances', 50], ['ovo', 100], ['mamao', 150]]),
        opt('Iogurte com aveia', [['iogurte', 170], ['aveia', 30], ['banana', 70]]),
        opt('Tapioca', [['tapioca', 45], ['minas', 30], ['ovo', 50]]),
      ] },
      { id: id(), nome: 'Almoço', hora: '12:00', opcoes: [
        opt('Frango com arroz e feijão', [['salada', 100], ['arroz', 120], ['feijaoCarioca', 100], ['frango', 120], ['azeite', 5]]),
        opt('Carne com batata-doce', [['salada', 100], ['legumes', 100], ['batataDoce', 150], ['patinho', 110], ['azeite', 5]]),
      ] },
      { id: id(), nome: 'Lanche', hora: '16:00', opcoes: [
        opt('Fruta e iogurte', [['maca', 130], ['iogurteGrego', 100]]),
        opt('Sanduíche', [['paoIntegral', 50], ['peru', 30], ['mucarela', 15]]),
      ] },
      { id: id(), nome: 'Jantar', hora: '19:30', opcoes: [
        opt('Peixe com legumes', [['salada', 100], ['legumes', 150], ['tilapia', 140], ['arrozInt', 100], ['azeite', 5]]),
        opt('Omelete', [['ovo', 150], ['legumes', 100], ['paoIntegral', 25]]),
      ] },
    ],
  };

  return { demo: true, profile, assessments, checkins, days, excluded: [], customFoods: [], plan, compras: { chave: '', marcados: [] } };
}
