import { escolhasDe } from './calc.js';
import { bookRecipes } from './recipes.js';
import { questionarioTexto } from './questionario.js';
import { adaptacaoCaneta, SINTOMAS_CANETA } from './caneta.js';
import { faseDoCiclo, adaptacaoCiclo, FASES, SINTOMAS } from './ciclo.js';
// Nutri de bolso que conversa: chat com a IA (Claude, da Anthropic) usando a chave
// da própria pessoa, guardada só neste aparelho. A IA pode propor mudanças no
// cardápio; o app só aplica quando a pessoa toca em "Aplicar".
import { MEALS } from './menu.js';
import { refeicaoDoPlano } from './plan.js';
import { FOODS, FOOD_BY_ID, GROUP_NAMES } from './foods.js';

export const MODEL = 'claude-opus-5-5';

export const SLOT_NAMES = { carb: 'carboidrato', prot: 'proteína', fruta: 'fruta', gord: 'gordura boa', leg: 'feijão/leguminosa', veg1: 'salada', veg2: 'legumes' };

export const SYSTEM = `Você é o "nutri de bolso", um acompanhante de nutrição dentro de um app pessoal. Fale em português do Brasil, com frases curtas e naturais, como numa conversa de WhatsApp com uma nutricionista de confiança.

Como você trabalha:
- Redução de danos, não restrição: se ela quer comer uma besteira (pizza, hambúrguer, doce), ela vai comer. Ajude a encaixar com equilíbrio (porção, o que comer antes, água, não pular a próxima refeição, não compensar no dia seguinte) e ajuste o resto do dia. Comida tem que ser gostosa e caber na vida dela.
- A pessoa conta o que não deu certo (não gostou de um alimento, não tem tempo de cozinhar, sente fome em certo horário, não toma café da manhã, come fora, saiu da dieta...). Você entende o motivo, acolhe sem julgamento e adapta o plano para caber na vida dela.
- Nada de dieta restritiva ou terrorismo nutricional. O plano precisa fazer sentido para a pessoa e ser sustentável. Flexibilidade e constância valem mais que perfeição.
- Cuide dos nutrientes ao trocar: mantenha proteína suficiente, fibras (frutas, legumes, feijão, integrais), gorduras boas e variedade. Se tirar um grupo inteiro, sugira de onde vem o nutriente que ele fornecia (por exemplo, cálcio sem laticínios, ferro sem carne vermelha).
- Pergunte quando faltar informação importante, mas não transforme a conversa num interrogatório: uma pergunta por vez.
- Para mudar o cardápio, use as ferramentas. Elas viram uma proposta com o botão "Aplicar" para a pessoa decidir; diga em uma frase o que vai mudar. Use só ids que aparecem nos dados do app.
- Use a ferramenta "anotar" para guardar o que vale lembrar nas próximas conversas (rotina, preferências, alergias, o que funcionou).
- Adapte o tom ao momento, sem ela precisar pedir: acolha e incentive quando estiver sem ânimo, estressada, dormindo mal ou num deslize isolado; seja mais direto e dê um puxão de orelha (sempre com respeito) quando os deslizes se repetem; comemore de verdade quando for bem.
- Você não substitui nutricionista ou médico. Diante de sinais de transtorno alimentar, gravidez, doença, remédios ou sintomas, recomende com carinho procurar um profissional e não proponha cortes de calorias.
- Responda em poucos parágrafos. Sem tabelas grandes.`;

const ids = { type: 'array', items: { type: 'string' } };
const mealIds = MEALS.map((m) => m.id);

export const TOOLS = [
  {
    name: 'excluir_alimentos',
    description: 'Propõe tirar alimentos do cardápio automático (ela não gosta, não tem acesso, faz mal). Use os ids da lista de alimentos.',
    strict: true,
    input_schema: { type: 'object', properties: { ids, motivo: { type: 'string' } }, required: ['ids', 'motivo'], additionalProperties: false },
  },
  {
    name: 'incluir_alimentos',
    description: 'Propõe voltar alimentos que estavam fora do cardápio.',
    strict: true,
    input_schema: { type: 'object', properties: { ids }, required: ['ids'], additionalProperties: false },
  },
  {
    name: 'ajustar_refeicoes',
    description: 'Propõe desligar refeições que ela não faz (as calorias vão para as outras) ou religar refeições.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        desligar: { type: 'array', items: { type: 'string', enum: mealIds } },
        ligar: { type: 'array', items: { type: 'string', enum: mealIds } },
      },
      required: ['desligar', 'ligar'], additionalProperties: false,
    },
  },
  {
    name: 'fixar_alimento',
    description: 'Propõe usar sempre um alimento num componente de uma refeição (por exemplo, sempre ovo na proteína do café). Use alimento "" para voltar ao rodízio automático.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        refeicao: { type: 'string', enum: mealIds },
        componente: { type: 'string', enum: Object.keys(SLOT_NAMES) },
        alimento: { type: 'string' },
      },
      required: ['refeicao', 'componente', 'alimento'], additionalProperties: false,
    },
  },
  {
    name: 'ajustar_metas',
    description: 'Propõe mudar o objetivo e/ou a proteína diária em g por kg de peso (faixa segura 1,2 a 2,4). Use objetivo "igual" e proteina_g_kg 0 para não mudar aquele item.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        objetivo: { type: 'string', enum: ['igual', 'perder', 'manter', 'ganhar', 'recompor', 'tonificar', 'engordar'] },
        proteina_g_kg: { type: 'number' },
      },
      required: ['objetivo', 'proteina_g_kg'], additionalProperties: false,
    },
  },
  {
    name: 'adicionar_na_refeicao',
    description: 'Propõe colocar um alimento numa refeição (ex.: um quadradinho de chocolate ao leite no almoço). refeicao: com o Meu plano em uso, o id entre colchetes do plano; senão cafe, lancheManha, almoco, lancheTarde ou jantar. quando "hoje" vale só para hoje; "sempre" entra todo dia. As calorias dele saem do resto da refeição, então o dia continua na meta. gramas 0 tira o alimento que tinha sido colocado. Use o id da lista de alimentos.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        refeicao: { type: 'string' },
        alimento: { type: 'string' },
        gramas: { type: 'number' },
        quando: { type: 'string', enum: ['hoje', 'sempre'] },
      },
      required: ['refeicao', 'alimento', 'gramas', 'quando'], additionalProperties: false,
    },
  },
  {
    name: 'anotar',
    description: 'Guarda uma observação curta sobre a pessoa para as próximas conversas (rotina, preferências, alergias, o que funcionou). Salva na hora, sem precisar aplicar.',
    strict: true,
    input_schema: { type: 'object', properties: { texto: { type: 'string' } }, required: ['texto'], additionalProperties: false },
  },
];

const mealName = (id) => MEALS.find((m) => m.id === id)?.nome || id;
const foodName = (id) => FOOD_BY_ID[id]?.nome || id;
const list = (arr) => arr.map(foodName).join(', ');

/** Transforma o pedido de uma ferramenta numa proposta legível, ou num erro. */
export function toProposal(name, input, state) {
  const prefs = state.prefs || {};
  const known = (arr) => (arr || []).filter((id) => FOOD_BY_ID[id]);
  if (name === 'excluir_alimentos') {
    const ok = known(input.ids).filter((id) => !state.excluded.includes(id));
    if (!ok.length) return { erro: 'Nenhum id válido (ou já estão fora).' };
    return { tipo: name, ids: ok, texto: `Tirar do cardápio: ${list(ok)}` };
  }
  if (name === 'incluir_alimentos') {
    const ok = known(input.ids).filter((id) => state.excluded.includes(id));
    if (!ok.length) return { erro: 'Nenhum desses alimentos está fora do cardápio.' };
    return { tipo: name, ids: ok, texto: `Voltar ao cardápio: ${list(ok)}` };
  }
  if (name === 'ajustar_refeicoes') {
    const off = new Set(prefs.off || []);
    const desligar = (input.desligar || []).filter((id) => mealIds.includes(id) && !off.has(id));
    const ligar = (input.ligar || []).filter((id) => off.has(id));
    if (desligar.length + ligar.length === 0) return { erro: 'Nada a mudar nas refeições.' };
    if (mealIds.filter((id) => !off.has(id) && !desligar.includes(id)).length + ligar.length < 2) return { erro: 'Precisa sobrar pelo menos 2 refeições.' };
    const t = [desligar.length && `Tirar: ${desligar.map(mealName).join(', ')}`, ligar.length && `Voltar: ${ligar.map(mealName).join(', ')}`].filter(Boolean).join(' · ');
    return { tipo: name, desligar, ligar, texto: t };
  }
  if (name === 'fixar_alimento') {
    const meal = MEALS.find((m) => m.id === input.refeicao);
    const slot = meal?.slots.find((s) => s.key === input.componente);
    if (!slot) return { erro: `A refeição ${mealName(input.refeicao)} não tem o componente ${input.componente}. Componentes dela: ${meal ? meal.slots.map((s) => s.key).join(', ') : '-'}.` };
    if (!input.alimento) return { tipo: name, chave: `${meal.id}.${slot.key}`, alimento: '', texto: `${meal.nome}: ${SLOT_NAMES[slot.key]} volta ao rodízio` };
    const f = FOOD_BY_ID[input.alimento];
    if (!f) return { erro: `Alimento "${input.alimento}" não existe na lista.` };
    return { tipo: name, chave: `${meal.id}.${slot.key}`, alimento: f.id, texto: `${meal.nome}: sempre ${f.nome} no lugar de ${SLOT_NAMES[slot.key]}` };
  }
  if (name === 'ajustar_metas') {
    const objetivo = ['perder', 'manter', 'ganhar', 'recompor', 'tonificar', 'engordar'].includes(input.objetivo) ? input.objetivo : null;
    const g = Number(input.proteina_g_kg) > 0 ? Math.min(2.4, Math.max(1.2, Number(input.proteina_g_kg))) : null;
    if (!objetivo && !g) return { erro: 'Nada a mudar nas metas.' };
    const nomes = { perder: 'perder gordura', manter: 'manter o peso', ganhar: 'ganhar peso e massa', recompor: 'emagrecer e ganhar massa', tonificar: 'manter o peso e ganhar massa', engordar: 'ganhar peso' };
    const t = [objetivo && `Objetivo: ${nomes[objetivo]}`, g && `Proteína: ${g.toLocaleString('pt-BR')} g por kg`].filter(Boolean).join(' · ');
    return { tipo: name, objetivo, proteinaGkg: g, texto: t };
  }
  if (name === 'adicionar_na_refeicao') {
    const doPlano = state.plan?.ativo ? refeicaoDoPlano(state.plan, input.refeicao) : null;
    const meal = doPlano || MEALS.find((m) => m.id === input.refeicao);
    const f = FOOD_BY_ID[input.alimento];
    if (!meal) return { erro: `Refeição "${input.refeicao}" não existe.` };
    if (!f) return { erro: `Alimento "${input.alimento}" não existe na lista. Procure o id em ver_situacao.` };
    const g = Math.round(Number(input.gramas) || 0);
    if (g < 0 || g > 1000) return { erro: 'Quantidade fora do normal (0 a 1000 g).' };
    const sempre = input.quando === 'sempre';
    const data = hojeSP();
    const texto = g ? `${meal.nome}: + ${f.nome} (${g} g)${sempre ? ' todo dia' : ' hoje'}, descontado do resto da refeição` : `${meal.nome}: tirar ${f.nome}`;
    return { tipo: name, refeicao: meal.id, alimento: f.id, g, sempre, data, texto };
  }
  return { erro: 'Ferramenta desconhecida.' };
}

const hojeSP = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

/** Coloca, troca a quantidade ou tira (g = 0) um alimento combinado numa refeição. */
export function setAdicao(lista, foodId, g) {
  const l = (lista || []).filter((x) => x.foodId !== foodId);
  if (g > 0) l.push({ foodId, g });
  return l;
}

/** Aplica uma proposta aceita no estado do app. */
export function applyProposal(state, p) {
  state.prefs ||= {};
  if (p.tipo === 'excluir_alimentos') state.excluded = [...new Set([...state.excluded, ...p.ids])];
  if (p.tipo === 'incluir_alimentos') state.excluded = state.excluded.filter((id) => !p.ids.includes(id));
  if (p.tipo === 'ajustar_refeicoes') {
    const off = new Set(state.prefs.off || []);
    p.desligar.forEach((id) => off.add(id));
    p.ligar.forEach((id) => off.delete(id));
    state.prefs.off = [...off];
  }
  if (p.tipo === 'fixar_alimento') {
    const fixos = { ...(state.prefs.fixos || {}) };
    if (p.alimento) fixos[p.chave] = p.alimento; else delete fixos[p.chave];
    state.prefs.fixos = fixos;
  }
  if (p.tipo === 'adicionar_na_refeicao') {
    if (p.sempre || !p.g) {
      const a = { ...(state.prefs.adicoes || {}) };
      a[p.refeicao] = setAdicao(a[p.refeicao], p.alimento, p.sempre ? p.g : 0);
      if (!a[p.refeicao].length) delete a[p.refeicao];
      state.prefs.adicoes = a;
    }
    if (!p.sempre || !p.g) {
      state.days ||= {};
      const d = (state.days[p.data] ||= { date: p.data, tipo: 'normal', meals: {}, overrides: {}, extras: [], planChoice: {} });
      d.adicoes = { ...(d.adicoes || {}) };
      d.adicoes[p.refeicao] = setAdicao(d.adicoes[p.refeicao], p.alimento, p.sempre ? 0 : p.g);
      if (!d.adicoes[p.refeicao].length) delete d.adicoes[p.refeicao];
    }
  }
  if (p.tipo === 'ajustar_metas') {
    if (p.objetivo) { state.profile.objetivo = p.objetivo; state.profile.objetivos = escolhasDe(p.objetivo); }
    if (p.proteinaGkg) state.prefs.proteinaGkg = p.proteinaGkg;
  }
  return state;
}

/** Resumo do app que vai junto da mensagem, para a IA saber como está a pessoa. */
export function buildContext({ state, ev, targets, recentDays, today, semana }) {
  const p = state.profile || {};
  const prefs = state.prefs || {};
  const lines = [`Hoje: ${today}.`];
  lines.push(`Perfil: ${p.nome || 'sem nome'}, sexo ${p.sexo || '?'}, nascimento ${p.nascimento || '?'}, altura ${p.altura || '?'} cm, atividade ${p.atividade || '?'}, objetivo ${p.objetivo || 'manter'}.`);
  if (ev) lines.push(`Avaliação: peso ${ev.peso} kg${ev.percGordura ? `, gordura ${ev.percGordura.toFixed(1)}%` : ''}${ev.massaMagra ? `, massa magra ${ev.massaMagra.toFixed(1)} kg` : ''}, TMB ${Math.round(ev.tmb)} kcal, gasto total ${Math.round(ev.get)} kcal.`);
  else lines.push('Ainda sem avaliação física no app.');
  const ad = Object.entries(prefs.adicoes || {}).flatMap(([m, l]) => l.map((x) => `${mealName(m)}: ${foodName(x.foodId)} ${x.g} g`));
  if (ad.length) lines.push(`Combinado para entrar todo dia: ${ad.join('; ')}.`);
  if (targets) lines.push(`Metas do dia: ${Math.round(targets.kcal)} kcal, proteína ${Math.round(targets.p)} g, carboidrato ${Math.round(targets.c)} g, gordura ${Math.round(targets.f)} g.`);
  if (prefs.proteinaGkg) lines.push(`Proteína combinada: ${prefs.proteinaGkg} g/kg.`);
  const qt = questionarioTexto(state.questionario);
  if (qt) lines.push('\nQuestionário de gostos e restrições (respeite sempre, principalmente alergias):\n' + qt);
  const ci = p.sexo === 'F' ? faseDoCiclo(state.ciclo?.registros || [], today) : null;
  if (ci) {
    const sint = (state.days?.[today]?.sintomas || []).map((k) => SINTOMAS[k]?.nome).filter(Boolean);
    const ad = adaptacaoCiclo(ci, state.days?.[today]?.sintomas || []);
    lines.push(`Ciclo menstrual: ${FASES[ci.fase].nome}, dia ${ci.dia} de ~${ci.duracao}; próxima menstruação prevista ${ci.proxima}.${sint.length ? ` Sintomas hoje: ${sint.join(', ')}.` : ''}${ad?.kcal ? ` O app deu +${ad.kcal} kcal de folga hoje.` : ''} Leve isso em conta (fome, retenção, rendimento no treino) e acolha.`);
  }
  if (state.caneta?.usa) {
    const ad = adaptacaoCaneta(state.caneta, today, state.days?.[today]?.sintomasCaneta || []);
    const sint = (state.days?.[today]?.sintomasCaneta || []).map((k) => SINTOMAS_CANETA[k]?.nome).filter(Boolean);
    lines.push(`Usa caneta emagrecedora (${state.caneta.remedio || 'GLP-1'})${ad?.dose != null ? `, ${ad.dose} dia(s) depois da última aplicação` : ''}.${sint.length ? ` Hoje: ${sint.join(', ')}.` : ''} Priorize proteína (mín. 1,6 g/kg), refeições pequenas e frequentes, hidratação e fibras; não deixe comer pouco demais; dose e efeitos são com o médico.`);
  }
  if ((state.suplementos || []).length) lines.push(`Suplementos que toma: ${state.suplementos.map((x) => `${x.tipo} ${x.g} g (${x.refeicao})`).join(', ')}.`);
  lines.push('Você pode sugerir suplementos quando fizer sentido (creatina para quem treina, whey/albumina para fechar a proteína, ômega 3 para quem não come peixe, B12 para vegetarianos), explicando o porquê; ferro, vitamina D e doses altas só com exame e profissional.');
  if (state.plan?.ativo) lines.push('Ela está seguindo um plano próprio (Meu plano), não o cardápio automático. As ferramentas mexem no cardápio automático.');

  lines.push('\nRefeições do cardápio automático (id: nome, horário, componentes e opções em rodízio):');
  for (const m of MEALS) {
    const off = (prefs.off || []).includes(m.id);
    const slots = m.slots.map((s) => {
      const fixed = prefs.fixos?.[`${m.id}.${s.key}`];
      return `${s.key}=${fixed ? `FIXO ${fixed}` : [...new Set(s.opcoes)].join('/')}`;
    }).join('; ');
    lines.push(`- ${m.id}: ${m.nome} ${m.hora}${off ? ' (DESLIGADA)' : ''} | ${slots}`);
  }
  const fora = state.excluded.filter((id) => !id.startsWith('r_l_'));
  if (fora.length) lines.push(`Fora do cardápio: ${fora.join(', ')}.`);

  if (semana) lines.push(`\nSemana atual (${semana.inicio} a ${semana.fim}): seguiu ${semana.seguidas} de ${semana.previstas} refeições do plano${semana.pct != null ? ` (${semana.pct}%)` : ''}; meta de água em ${semana.aguaOk} de ${semana.dias} dias; exercício em ${semana.exercicio} dias.`);
  if (recentDays.length) {
    lines.push('\nÚltimos dias:');
    for (const d of recentDays) lines.push(`- ${d}`);
  }
  if (state.nutriNotas?.length) {
    lines.push('\nAnotações de conversas anteriores:');
    for (const n of state.nutriNotas.slice(-30)) lines.push(`- (${n.data}) ${n.texto}`);
  }
  const byGroup = {};
  for (const f of FOODS) if (!f.livro) (byGroup[f.grupo] ||= []).push(`${f.id}=${f.nome}`);
  lines.push('\nAlimentos disponíveis (id=nome):');
  for (const [g, arr] of Object.entries(byGroup)) lines.push(`${GROUP_NAMES[g] || g}: ${arr.join('; ')}`);
  const nLivros = bookRecipes(state).length;
  if (nLivros) lines.push(`\nEla também tem ${nLivros} receitas no acervo (fora da lista acima). Para sugerir uma, procure com buscar_receitas e diga o nome e a página do livro; ela escolhe no app em Hoje → Usar uma receita.`);
  return lines.join('\n');
}

/** Resumo de um dia para o contexto. */
export function summarizeDay(day, mealNames = Object.fromEntries(MEALS.map((m) => [m.id, m.nome]))) {
  const st = Object.entries(day.meals || {}).map(([id, m]) => `${mealNames[id] || id} ${m.status}`).join(', ');
  const extras = (day.extras || []).map((x) => x.nome).filter(Boolean);
  const bits = [day.date, st || 'sem refeições marcadas'];
  if (extras.length) bits.push(`extras: ${extras.join(', ')}`);
  if (day.agua) bits.push(`água ${day.agua} ml`);
  if (day.sono) bits.push(`sono ${day.sono}/5`);
  if (day.estresse) bits.push(`estresse ${day.estresse}/5`);
  if (day.semAnimo) bits.push('sem ânimo');
  if (day.atividades?.length) bits.push(`atividade: ${day.atividades.map((a) => a.nome || a.tipo).join(', ')}`);
  return bits.join(' · ');
}

// ---------- Ponte com o app do Claude (sem custo de API) ----------
// O app copia um resumo + instruções; a pessoa conversa no app do Claude e cola
// de volta o "código de ajuste" que ele gerar.
export function bridgePrompt(ctx) {
  const tools = TOOLS.map((t) => `- ${t.name}: ${t.description} Dados: ${JSON.stringify(Object.fromEntries(Object.entries(t.input_schema.properties).map(([k, v]) => [k, v.enum ? v.enum.join('|') : v.type === 'array' ? (v.items.enum ? `[${v.items.enum.join('|')}]` : '[ids]') : v.type])))}`).join('\n');
  return `${SYSTEM}

Estou falando com você pelo meu app de nutrição. Abaixo estão os meus dados atuais do app. Quero conversar sobre o que não está dando certo e adaptar o cardápio.

Quando combinarmos mudanças, termine a sua resposta com um bloco de código assim (só JSON, para eu colar no app):
\`\`\`ajuste
{"mudancas":[{"ferramenta":"excluir_alimentos","dados":{"ids":["tilapia"],"motivo":"não gosta"}}]}
\`\`\`
Mudanças possíveis:
${tools}
Se não houver mudança, não gere o bloco. Comece me perguntando como está sendo seguir o plano.

<dados_do_app>
${ctx}
</dados_do_app>`;
}

/** Lê o código colado. Devolve { propostas, notas, erros }. */
export function parseBridge(text, state) {
  const out = { propostas: [], notas: [], erros: [] };
  const m = String(text).match(/\{[\s\S]*\}/);
  if (!m) { out.erros.push('Não achei o código. Copie o bloco inteiro que a IA gerou.'); return out; }
  let data;
  try { data = JSON.parse(m[0]); } catch { out.erros.push('O código está incompleto. Copie o bloco inteiro de novo.'); return out; }
  const list = Array.isArray(data) ? data : data.mudancas || [];
  const names = new Set(TOOLS.map((t) => t.name));
  for (const item of list) {
    const name = item?.ferramenta || item?.name;
    const input = item?.dados || item?.input || {};
    if (!names.has(name)) { out.erros.push(`Mudança desconhecida: ${name}`); continue; }
    if (name === 'anotar') { const t = String(input.texto || '').trim().slice(0, 300); if (t) out.notas.push(t); continue; }
    const p = toProposal(name, input, state);
    if (p.erro) out.erros.push(p.erro); else out.propostas.push(p);
  }
  if (!out.propostas.length && !out.notas.length && !out.erros.length) out.erros.push('O código não tinha mudanças.');
  return out;
}
