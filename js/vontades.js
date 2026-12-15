// Redução de danos: quando bate a vontade, ela come, registra e o dia se ajusta. Sem culpa.
// Porções e macros médios (aproximados) de uma unidade.
export const VONTADES = [
  { id: 'pizza', nome: 'Pizza', un: 'fatia', emoji: '🍕', kcal: 280, p: 12, c: 30, f: 12, max: 6 },
  { id: 'hamburguer', nome: 'Hambúrguer', un: 'lanche', emoji: '🍔', kcal: 600, p: 30, c: 45, f: 32, max: 2 },
  { id: 'batataFrita', nome: 'Batata frita', un: 'porção pequena', emoji: '🍟', kcal: 300, p: 4, c: 38, f: 15, max: 3 },
  { id: 'salgado', nome: 'Salgado frito (coxinha, pastel)', un: 'unidade', emoji: '🥟', kcal: 280, p: 8, c: 28, f: 15, max: 4 },
  { id: 'brigadeiro', nome: 'Brigadeiro / docinho', un: 'unidade', emoji: '🍬', kcal: 100, p: 1, c: 14, f: 4, max: 8 },
  { id: 'chocolate', nome: 'Chocolate ao leite', un: 'barra pequena (25 g)', emoji: '🍫', kcal: 135, p: 2, c: 15, f: 8, max: 6 },
  { id: 'bolo', nome: 'Bolo com cobertura', un: 'fatia', emoji: '🍰', kcal: 350, p: 4, c: 50, f: 15, max: 3 },
  { id: 'sorvete', nome: 'Sorvete', un: 'bola', emoji: '🍨', kcal: 140, p: 2, c: 17, f: 7, max: 4 },
  { id: 'acai', nome: 'Açaí com complementos', un: 'copo de 300 ml', emoji: '🍇', kcal: 450, p: 5, c: 70, f: 15, max: 2 },
  { id: 'lasanha', nome: 'Lasanha / massa com molho branco', un: 'prato', emoji: '🍝', kcal: 550, p: 25, c: 50, f: 27, max: 2 },
  { id: 'refri', nome: 'Refrigerante', un: 'lata', emoji: '🥤', kcal: 140, p: 0, c: 35, f: 0, max: 4 },
  { id: 'cerveja', nome: 'Cerveja', un: 'lata', emoji: '🍺', kcal: 150, p: 1, c: 13, f: 0, max: 8 },
  { id: 'vinho', nome: 'Vinho', un: 'taça', emoji: '🍷', kcal: 125, p: 0, c: 4, f: 0, max: 6 },
];

export function vontadeMacros(v, qtd) {
  return { kcal: v.kcal * qtd, p: v.p * qtd, c: v.c * qtd, f: v.f * qtd };
}

/** Dicas de redução de danos para o que ela escolheu. */
export function dicasDanos(v, qtd) {
  const d = [];
  const doce = ['brigadeiro', 'chocolate', 'bolo', 'sorvete', 'acai'].includes(v.id);
  const alcool = ['cerveja', 'vinho'].includes(v.id);
  d.push('Coma sentada, devagar e com vontade. Aproveitar de verdade satisfaz com menos.');
  if (doce) d.push('Doce logo depois de uma refeição com proteína pesa menos na fome e na glicemia do que sozinho no meio da tarde.');
  else if (!alcool) d.push('Comece por uma proteína ou uma salada se tiver: você chega menos faminta e para quando estiver satisfeita.');
  if (alcool) d.push('Alterne cada dose com um copo de água e não beba de estômago vazio. Um petisco com proteína ajuda.');
  if (['refri'].includes(v.id)) d.push('A versão zero mata a vontade sem o açúcar, se você curtir.');
  if (qtd >= 3 && !alcool) d.push('Se a vontade passar antes de acabar, tudo bem guardar o resto para outro dia.');
  d.push('Não pule a próxima refeição nem compense amanhã: o app já ajustou o resto do dia. Uma refeição não estraga o processo, o que conta é a semana.');
  d.push('Beba água ao longo do dia e mantenha a proteína nas próximas refeições.');
  return d;
}

/** Quantas "vontades" ela registrou nos últimos 7 dias (até a data). */
export function vontadesSemana(days, date) {
  const ini = new Date(date + 'T12:00:00'); ini.setDate(ini.getDate() - 6);
  const desde = ini.toISOString().slice(0, 10);
  return Object.values(days).filter((d) => d.date >= desde && d.date <= date)
    .reduce((n, d) => n + (d.extras || []).filter((x) => x.vontade).length, 0);
}
export const VONTADES_LIVRES = 2;

// Trocas gostosas quando a vontade vira rotina (busca no acervo de receitas).
export const TROCAS = {
  pizza: ['pizza'], hamburguer: ['hamburguer', 'hambúrguer'], batataFrita: ['batata', 'chips'], salgado: ['coxinha', 'empada', 'pastel', 'esfiha'],
  brigadeiro: ['brigadeiro', 'docinho'], chocolate: ['chocolate', 'brownie'], bolo: ['bolo'], sorvete: ['sorvete', 'picolé', 'nice cream'],
  acai: ['açaí', 'acai'], lasanha: ['lasanha', 'escondidinho'], refri: ['refrigerante', 'suco'], cerveja: [], vinho: [],
};

/** Tom da tela conforme a frequência: livre, atenção ou firme. */
export function tomVontade(n) {
  if (n < VONTADES_LIVRES) return { nivel: 'livre', texto: `Você tem ${VONTADES_LIVRES - n} vontade${VONTADES_LIVRES - n > 1 ? 's' : ''} livre${VONTADES_LIVRES - n > 1 ? 's' : ''} nesta semana. Aproveite sem culpa.` };
  if (n === VONTADES_LIVRES) return { nivel: 'atencao', texto: 'Esta já passa das 2 vontades livres da semana. Pode comer, mas que tal uma versão caseira que mata a vontade e ajuda no processo?' };
  return { nivel: 'firme', texto: `Já foram ${n} vontades nos últimos 7 dias. Vontade todo dia não é vontade, é hábito, e ele atrasa seu resultado. Vamos de troca gostosa hoje? Se a fome estiver grande, pode ser que as refeições estejam pequenas: me conta na conversa com o nutri.` };
}
