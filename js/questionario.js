// Questionário de hábitos e gostos: personaliza a montagem do cardápio.
import { bookRecipes } from './recipes.js';
import { FOODS } from './foods.js';

const LATICINIOS = ['iogurte', 'iogurteGrego', 'iogurteProteico', 'cottage', 'minas', 'ricota', 'mucarela', 'requeijaoLight', 'parmesao', 'leite', 'leiteIntegral', 'whey', 'manteiga'];
const GLUTEN = ['paoFrances', 'paoIntegral', 'paoForma', 'paoSirio', 'wrap', 'torrada', 'macarrao', 'macarraoInt', 'aveia', 'granola', 'cuscuzMarroquino'];
const PEIXES = ['tilapia', 'salmao', 'merluza', 'sardinha', 'atum', 'atumOleo'];
const FRUTOS_MAR = ['camarao'];
const OLEAGINOSAS = ['castanha', 'caju', 'amendoa', 'nozes'];
const AMENDOIM = ['amendoim', 'pastaAmendoim'];
const OVO = ['ovo', 'clara'];
const SOJA = ['tofu', 'edamame'];
const CARNES = ['frango', 'coxaFrango', 'patinho', 'carneMoida', 'alcatra', 'lombo', 'figado', 'peru'];
const PORCO = ['lombo'];

export const ALERGIAS = {
  lactose: { nome: 'Intolerância à lactose', ids: LATICINIOS.filter((x) => !['whey', 'parmesao'].includes(x)) },
  leite: { nome: 'Alergia à proteína do leite', ids: LATICINIOS },
  gluten: { nome: 'Glúten (doença celíaca ou sensibilidade)', ids: GLUTEN },
  ovo: { nome: 'Ovo', ids: OVO },
  peixe: { nome: 'Peixe', ids: PEIXES },
  frutosMar: { nome: 'Frutos do mar', ids: FRUTOS_MAR },
  amendoim: { nome: 'Amendoim', ids: AMENDOIM },
  oleaginosas: { nome: 'Castanhas e nozes', ids: OLEAGINOSAS },
  soja: { nome: 'Soja', ids: SOJA },
};

export const RESTRICOES = {
  vegetariana: { nome: 'Vegetariana (come ovo e laticínios)', ids: [...CARNES, ...PEIXES, ...FRUTOS_MAR] },
  vegana: { nome: 'Vegana', ids: [...CARNES, ...PEIXES, ...FRUTOS_MAR, ...LATICINIOS, ...OVO] },
  semPorco: { nome: 'Não come carne de porco', ids: PORCO },
  semCarneVermelha: { nome: 'Não come carne vermelha', ids: ['patinho', 'carneMoida', 'alcatra', 'lombo', 'figado'] },
  semFigado: { nome: 'Não come vísceras (fígado)', ids: ['figado'] },
};

export const PERGUNTAS = [
  { id: 'refeicoes', titulo: 'Quantas refeições você gosta de fazer por dia?', op: { 3: '3 (café, almoço e jantar)', 4: '4 (com um lanche à tarde)', 5: '5 (com lanche de manhã e à tarde)' } },
  { id: 'cafe', titulo: 'Como é seu café da manhã?', op: { salgado: 'Prefiro salgado (pão, ovo, queijo)', doce: 'Prefiro doce (iogurte, frutas, aveia)', ambos: 'Tanto faz', nao: 'Não costumo tomar café da manhã' } },
  { id: 'jantar', titulo: 'À noite você prefere...', op: { refeicao: 'Comida de verdade (arroz, feijão, carne...)', lanche: 'Um lanche (sanduíche, tapioca, omelete...)', ambos: 'Depende do dia' } },
  { id: 'paladar', titulo: 'No geral, você é mais de...', op: { doce: 'Doce', salgado: 'Salgado', ambos: 'Os dois' } },
  { id: 'cozinha', titulo: 'Quanto tempo você tem para cozinhar?', op: { gosto: 'Gosto de cozinhar e tenho tempo', pouco: 'Pouco tempo, prefiro coisas rápidas', marmita: 'Faço marmitas para a semana', nao: 'Quase não cozinho (como fora ou peço)' } },
  { id: 'fome', titulo: 'Em que hora do dia bate mais fome?', op: { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', igual: 'Não tenho um horário' } },
  { id: 'doceDepois', titulo: 'Sente vontade de doce depois do almoço ou do jantar?', op: { sim: 'Sim, quase sempre', asVezes: 'Às vezes', nao: 'Não' } },
  { id: 'treino', titulo: 'Em que horário costuma treinar?', op: { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', naoTreina: 'Não treino por enquanto' } },
];

export function emptyQuestionario() {
  return { alergias: [], restricoes: [], outras: '', naoGosta: '', naoGostaIds: [], respostas: {}, auto: [], respondido: null };
}

// Palavras nos ingredientes das receitas dos livros que indicam o alérgeno.
const PALAVRAS = {
  lactose: ['leite', 'queijo', 'iogurte', 'requeij', 'creme de leite', 'nata', 'muçarela', 'mussarela', 'cottage', 'ricota', 'manteiga', 'parmes', 'leite condensado'],
  leite: ['leite', 'queijo', 'iogurte', 'requeij', 'creme de leite', 'nata', 'muçarela', 'mussarela', 'cottage', 'ricota', 'manteiga', 'parmes', 'whey', 'soro de leite', 'caseína'],
  gluten: ['trigo', 'pão', 'pao ', 'aveia', 'macarrão', 'macarrao', 'cevada', 'centeio', 'malte', 'rap10', 'wrap', 'torrada', 'biscoito', 'bolacha', 'farinha de rosca', 'cuscuz marroquino'],
  ovo: ['ovo', 'clara', 'gema'],
  peixe: ['peixe', 'atum', 'sardinha', 'salmão', 'salmao', 'tilápia', 'tilapia', 'merluza', 'bacalhau', 'pescada'],
  frutosMar: ['camarão', 'camarao', 'lula', 'polvo', 'marisco', 'siri', 'caranguejo', 'mexilh'],
  amendoim: ['amendoim'],
  oleaginosas: ['castanha', 'nozes', 'noz ', 'amêndoa', 'amendoa', 'avelã', 'avela', 'pistache', 'macadâmia'],
  soja: ['soja', 'tofu', 'shoyu', 'edamame'],
  vegetariana: ['frango', 'carne', 'peito de peru', 'presunto', 'bacon', 'calabresa', 'linguiça', 'atum', 'sardinha', 'camarão', 'peixe', 'salmão', 'tilápia', 'patinho', 'costela', 'lombo', 'salame', 'peru'],
  semPorco: ['bacon', 'lombo', 'linguiça', 'calabresa', 'presunto', 'salame', 'porco', 'pernil', 'costelinha'],
  semCarneVermelha: ['carne moída', 'patinho', 'alcatra', 'costela', 'acém', 'músculo', 'carne de sol', 'bacon', 'lombo', 'calabresa'],
  semFigado: ['fígado', 'figado'],
};
PALAVRAS.vegana = [...PALAVRAS.vegetariana, ...PALAVRAS.leite, ...PALAVRAS.ovo, 'mel'];

const semAcento = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const textTerms = (t) => String(t || '').split(/[,;\n]+/).map((x) => semAcento(x.trim())).filter((x) => x.length >= 3);
/** Palavras dos alimentos que ela não gosta (lista marcada + texto livre). */
export function dislikedTerms(q) {
  const nomes = (q.naoGostaIds || []).map((id) => FOODS.find((f) => f.id === id)?.nome).filter(Boolean)
    .map((n) => semAcento(n.replace(/\(.*?\)/g, '').split(',')[0].trim()));
  return [...new Set([...nomes, ...textTerms(q.naoGosta)])].filter((x) => x.length >= 3);
}

/** Receitas dos livros com ingrediente que ela não pode comer. */
export function recipesExcluded(q, receitasLivros = []) {
  const ws = [...(q.alergias || []), ...(q.restricoes || [])].flatMap((k) => PALAVRAS[k] || []).map(semAcento)
    .concat(dislikedTerms(q));
  if (!ws.length) return [];
  return receitasLivros.filter((r) => {
    const txt = ' ' + semAcento([r.nome, ...(r.ingredientesTexto || r.ingredientes || [])].join(' ')) + ' ';
    return ws.some((w) => txt.includes(w));
  }).map((r) => 'r_' + r.id);
}

/** Alimentos que saem do cardápio por causa das alergias e restrições marcadas. */
export function excludedFrom(q) {
  const ids = new Set();
  for (const k of q.alergias || []) for (const id of ALERGIAS[k]?.ids || []) ids.add(id);
  for (const k of q.restricoes || []) for (const id of RESTRICOES[k]?.ids || []) ids.add(id);
  for (const id of q.naoGostaIds || []) ids.add(id);
  const termos = textTerms(q.naoGosta);
  if (termos.length) for (const f of FOODS) if (!f.receita && termos.some((t) => semAcento(f.nome).includes(t))) ids.add(f.id);
  const known = new Set(FOODS.map((f) => f.id));
  return [...ids].filter((id) => known.has(id));
}

/**
 * Aplica o questionário ao estado: tira os alimentos das alergias/restrições
 * (sem mexer nos que ela tirou à mão) e ajusta refeições e preferências do cardápio.
 */
export function applyQuestionario(state, q) {
  const novos = [...excludedFrom(q), ...recipesExcluded(q, bookRecipes(state))];
  const manuais = (state.excluded || []).filter((id) => !(state.questionario?.auto || []).includes(id));
  state.excluded = [...new Set([...manuais, ...novos])];
  const r = q.respostas || {};
  state.prefs ||= {};
  const off = new Set((state.prefs.off || []).filter((id) => !['cafe', 'lancheManha', 'lancheTarde'].includes(id)));
  if (r.refeicoes === '3') { off.add('lancheManha'); off.add('lancheTarde'); }
  if (r.refeicoes === '4') off.add('lancheManha');
  if (r.cafe === 'nao') off.add('cafe');
  state.prefs.off = [...off];
  state.prefs.jantarLanche = r.jantar === 'lanche';
  state.prefs.sabor = r.cafe === 'doce' || r.cafe === 'salgado' ? r.cafe : (r.paladar === 'doce' || r.paladar === 'salgado' ? r.paladar : '');
  state.prefs.paladar = r.paladar || '';
  state.questionario = { ...q, auto: novos, respondido: new Date().toISOString().slice(0, 10) };
  return state;
}

// Reavalia as fichas em backups antigos sem redefinir preferências, datas ou exclusões manuais.
export function refreshBookRestrictions(state) {
  const q = state.questionario;
  if (!q?.respondido) return;
  const previous = new Set((q.auto || []).filter((id) => id.startsWith('r_l_')));
  const blocked = recipesExcluded(q, bookRecipes(state));
  q.auto = [...(q.auto || []).filter((id) => !previous.has(id)), ...blocked];
  state.excluded = [...new Set([...(state.excluded || []).filter((id) => !previous.has(id)), ...blocked])];
}

/** Resumo em texto para o nutri do Claude. */
export function questionarioTexto(q) {
  if (!q?.respondido) return '';
  const r = q.respostas || {};
  const linhas = [];
  if (q.alergias?.length) linhas.push('Alergias/intolerâncias: ' + q.alergias.map((k) => ALERGIAS[k]?.nome).filter(Boolean).join(', '));
  if (q.restricoes?.length) linhas.push('Restrições: ' + q.restricoes.map((k) => RESTRICOES[k]?.nome).filter(Boolean).join(', '));
  if (q.outras) linhas.push('Outras restrições: ' + q.outras);
  if (q.naoGosta) linhas.push('Não gosta de: ' + q.naoGosta);
  for (const p of PERGUNTAS) if (r[p.id]) linhas.push(`${p.titulo} ${p.op[r[p.id]]}`);
  return linhas.join('\n');
}
