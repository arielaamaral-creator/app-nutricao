// Nutricionista de bolso: lê os registros recentes e conversa com você.
// Regras simples e transparentes, sem IA: cada mensagem diz o que observou.
import { direcao } from './calc.js';

const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];

function shift(date, n) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const TEXTS = {
  semRegistro: {
    gentil: ['Senti sua falta por aqui! Não precisa ser perfeito: marcar só as refeições principais já ajuda muito.', 'Faz uns dias que você não registra nada. Tudo bem? Recomeçar hoje vale tanto quanto nunca ter parado.'],
    firme: ['{n} dias sem registrar nada. Sem registro eu não consigo te ajudar, e você perde a noção do que está comendo. Bora marcar o dia de hoje?', 'Sumiu, hein? {n} dias sem anotar. Não precisa ser perfeito, mas precisa aparecer.'],
  },
  adesaoBaixa: {
    gentil: ['Nesta semana você seguiu cerca de {pct}% das refeições. Que tal escolher uma refeição para caprichar amanhã, em vez de tentar mudar tudo de uma vez?', 'A semana saiu um pouco do plano ({pct}% das refeições). Acontece. Uma refeição de cada vez.'],
    firme: ['Só {pct}% das refeições seguidas nesta semana. Assim o resultado não vem. O que está atrapalhando: tempo, fome ou vontade? Me diz no check-in.', '{pct}% de adesão. Você sabe o que precisa fazer: planeje amanhã hoje à noite e deixe as marmitas prontas.'],
  },
  extras: {
    gentil: ['Foram {kcal} kcal fora do plano nos últimos 7 dias. Vale olhar o guia "Vou comer fora" antes da próxima saída.', 'Os extras da semana somaram {kcal} kcal. Nada grave se for pontual, só fique de olho.'],
    firme: ['{kcal} kcal fora do plano em 7 dias. Isso é praticamente um dia inteiro a mais de comida. Segura a mão nos próximos dias.', 'Os extras passaram de {kcal} kcal na semana. Escolha com antecedência onde você vai flexibilizar, em vez de deixar acontecer.'],
  },
  alcool: {
    gentil: ['{n} bebidas alcoólicas na semana. Além das calorias, o álcool atrapalha sono e recuperação. Tente intercalar com água.'],
    firme: ['{n} doses de álcool em 7 dias. Isso pesa no resultado e no sono. Defina um limite para a próxima saída.'],
  },
  agua: {
    gentil: ['A água ficou abaixo da meta na maior parte da semana. Deixe uma garrafa à vista: ajuda a lembrar.'],
    firme: ['Água abaixo da meta em {n} dos últimos 7 dias. É o hábito mais fácil da lista. Garrafa do lado, agora.'],
  },
  sono: {
    gentil: ['Seu sono andou fraco nos últimos dias. Dormir mal aumenta a fome e a vontade de doce, então pegue leve com você.'],
    firme: ['Sono ruim na maior parte da semana. Sem dormir direito, a fome desregula. Tente ir para a cama 30 minutos mais cedo.'],
  },
  pesoCaindo: {
    gentil: ['Você perdeu {kg} kg nas últimas semanas. Que orgulho! Continue no seu ritmo.', 'Menos {kg} kg desde {data}. O esforço está aparecendo!'],
    firme: ['Menos {kg} kg. Resultado de quem está fazendo a parte dela. Agora é manter o ritmo.'],
  },
  pesoParado: {
    gentil: ['Seu peso está estável há algumas semanas. Isso é normal, o corpo tem fases. Olhe também as medidas e como as roupas estão vestindo.'],
    firme: ['Peso parado há semanas. Hora de revisar: os extras, os finais de semana e as porções estão mesmo como no plano?'],
  },
  pesoSubindo: {
    gentil: ['O peso subiu {kg} kg nas últimas semanas. Pode ser retenção, ciclo ou mais comida fora. Vamos olhar a semana com calma.'],
    firme: ['Subiu {kg} kg. Não é o fim do mundo, mas é sinal. Revise os extras e os finais de semana.'],
  },
  sequencia: {
    gentil: ['{n} semanas seguidas de check-in! Constância é o que mais faz diferença.'],
    firme: ['{n} semanas seguidas de check-in. É assim que se faz.'],
  },
  adesaoAlta: {
    gentil: ['Semana linda: {pct}% das refeições seguidas. Parabéns!', '{pct}% de adesão nesta semana. Você está mandando bem!'],
    firme: ['{pct}% de adesão. Excelente. Continue assim.'],
  },
  aguaOk: {
    gentil: ['Meta de água batida em {n} dos últimos 7 dias. Seu corpo agradece!'],
    firme: ['Água em dia em {n} dos 7 dias. Bom.'],
  },
  consolo: {
    gentil: [
      'Dias sem ânimo fazem parte. Hoje, foque só no básico: beber água, comer uma refeição de verdade e dormir. Amanhã a gente retoma.',
      'Está tudo bem não estar 100%. Você não precisa ser perfeita, só não desistir. Uma refeição boa hoje já conta.',
      'Lembre do porquê você começou. Não precisa dar conta de tudo hoje: faça o mínimo e seja gentil com você.',
    ],
    firme: [
      'Sem ânimo acontece com todo mundo. Não precisa render o máximo hoje, mas também não joga tudo para o alto: água, proteína nas refeições e dormir cedo.',
      'Motivação vai e volta, hábito fica. Faça o mínimo hoje e amanhã você agradece.',
    ],
  },
  inicio: {
    gentil: ['Oi! Eu sou seu nutri de bolso. Conforme você registra refeições, água e check-ins, eu vou te dando retorno por aqui.'],
    firme: ['Oi! Sou seu nutri de bolso. Registre refeições, água e check-ins que eu te digo como você está indo, sem rodeios.'],
  },
};

function fill(t, vars) {
  return t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

/**
 * Analisa os últimos 7 dias e devolve mensagens em ordem de prioridade.
 * ctx: { days, checkins, weights:[{x,y}], objetivo, waterGoalMl, today, semAnimo }
 * O tom se adapta ao momento (ver adaptiveTone); ctx.tom só serve para forçar um tom nos testes.
 */
export function coachMessages(ctx) {
  const seed = Number(ctx.today.replace(/-/g, ''));
  const out = [];
  // Junta as mensagens e só escolhe o texto no fim, depois de decidir o tom.
  const say = (key, tipo, vars = {}) => out.push({ tipo, key, vars });
  const finish = (tom) => out.map((m, i) => ({ tipo: m.tipo, key: m.key, tom, texto: fill(pick(TEXTS[m.key][tom], seed + i), m.vars) }));

  if (ctx.semAnimo) say('consolo', 'consolo');

  const last7 = Array.from({ length: 7 }, (_, i) => ctx.days[shift(ctx.today, -(i + 1))]).filter(Boolean);
  const anyData = Object.keys(ctx.days).length || ctx.checkins.length;
  if (!anyData) { say('inicio', 'dica'); return finish('gentil'); }

  // Dias recentes sem registro nenhum.
  let gap = 0;
  for (let i = 0; i <= 7; i++) {
    const d = ctx.days[shift(ctx.today, -i)];
    const has = d && (Object.keys(d.meals || {}).length || (d.extras || []).length || d.agua);
    if (has) break;
    gap++;
  }
  if (gap >= 3 && gap <= 7 && i_registeredBefore(ctx)) say('semRegistro', 'puxao', { n: gap });

  // Adesão às refeições.
  let feitas = 0, total = 0;
  for (const d of last7) {
    for (const m of Object.values(d.meals || {})) {
      total++;
      if (m.status === 'feita') feitas++;
    }
  }
  const pct = total >= 6 ? Math.round((feitas / total) * 100) : null;

  // Extras e álcool.
  const extras = last7.flatMap((d) => d.extras || []);
  const extraKcal = Math.round(extras.reduce((a, x) => a + (x.kcal || 0), 0));
  const alcool = extras.filter((x) => x.tipo === 'bebida' && !/refrigerante|suco/i.test(x.nome)).length;

  // Água e sono.
  const aguaDias = last7.filter((d) => (d.agua || 0) >= ctx.waterGoalMl).length;
  const aguaRegistrada = last7.filter((d) => d.agua).length;
  const sonoRuim = last7.filter((d) => d.sono && d.sono <= 2).length;

  // Peso: compara a média das últimas 2 medidas com a de ~4 semanas antes.
  const w = ctx.weights;
  let deltaW = null, desde = null;
  if (w.length >= 3) {
    const lastDate = w[w.length - 1].x;
    const ref = [...w].reverse().find((p) => p.x <= shift(lastDate, -21));
    if (ref) { deltaW = w[w.length - 1].y - ref.y; desde = ref.x; }
  }
  // Combinações contam pela direção do peso: emagrecer + massa ainda é perder peso.
  const quer = direcao(ctx.objetivo || 'manter');

  // Puxões de orelha.
  if (pct != null && pct < 60) say('adesaoBaixa', 'puxao', { pct });
  if (extraKcal >= 1200) say('extras', 'puxao', { kcal: extraKcal.toLocaleString('pt-BR') });
  if (alcool >= 5) say('alcool', 'puxao', { n: alcool });
  if (aguaRegistrada >= 4 && aguaDias <= 2) say('agua', 'puxao', { n: 7 - aguaDias });
  if (sonoRuim >= 3) say('sono', 'dica');
  if (deltaW != null) {
    const kg = Math.abs(deltaW).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    const dataBR = desde.split('-').reverse().slice(0, 2).join('/');
    if (quer === 'perder' && deltaW <= -0.5) say('pesoCaindo', 'parabens', { kg, data: dataBR });
    else if (quer === 'perder' && deltaW >= 0.8) say('pesoSubindo', 'puxao', { kg });
    else if (quer === 'perder' && Math.abs(deltaW) < 0.3) say('pesoParado', 'dica');
    else if (quer === 'ganhar' && deltaW >= 0.5) say('pesoCaindo', 'parabens', { kg, data: dataBR });
  }

  // Parabéns.
  if (pct != null && pct >= 85) say('adesaoAlta', 'parabens', { pct });
  if (aguaDias >= 5) say('aguaOk', 'parabens', { n: aguaDias });
  const streak = ctx.streak || 0;
  if (streak >= 3) say('sequencia', 'parabens', { n: streak });

  if (!out.length) say('inicio', 'dica');

  // Semana anterior (8 a 14 dias atrás), para saber se o deslize é repetido.
  let feitasAnt = 0, totalAnt = 0;
  for (let i = 8; i <= 14; i++) for (const m of Object.values(ctx.days[shift(ctx.today, -i)]?.meals || {})) { totalAnt++; if (m.status === 'feita') feitasAnt++; }
  const pctAnt = totalAnt >= 6 ? Math.round((feitasAnt / totalAnt) * 100) : null;
  const recent3 = Array.from({ length: 3 }, (_, i) => ctx.days[shift(ctx.today, -i)]).filter(Boolean);
  const estressada = recent3.some((d) => d.estresse >= 4);
  const tom = ctx.tom || adaptiveTone({ semAnimo: ctx.semAnimo, estressada, sonoRuim, pct, pctAnt, gap, extraKcal, alcool });
  return finish(tom);
}

/**
 * Escolhe o tom pelo momento: acolhe quando ela está mal (sem ânimo, estresse,
 * sono ruim) e fica firme só quando o deslize se repete.
 */
export function adaptiveTone({ semAnimo, estressada, sonoRuim = 0, pct, pctAnt, gap = 0, extraKcal = 0, alcool = 0 }) {
  if (semAnimo || estressada || sonoRuim >= 3) return 'gentil';
  const repetido = pct != null && pct < 60 && pctAnt != null && pctAnt < 60;
  if (repetido || gap >= 4 || extraKcal >= 2000 || alcool >= 6) return 'firme';
  return 'gentil';
}

function i_registeredBefore(ctx) {
  return Object.keys(ctx.days).some((d) => d < shift(ctx.today, -2));
}
