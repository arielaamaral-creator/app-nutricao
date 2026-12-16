// Meus suplementos: o que ela toma, quanto e em que refeição. Os que têm calorias entram nas metas.
export const SUPLEMENTOS = {
  whey: { foodId: 'whey', g: 30, ref: 'lancheTarde', dica: 'Boa logo depois do treino ou num lanche com pouca proteína.' },
  albumina: { foodId: 'albumina', g: 30, ref: 'lancheTarde', dica: 'Alternativa ao whey para quem não tolera lactose.' },
  colageno: { foodId: 'colageno', g: 10, ref: 'cafe', dica: 'Conta como proteína, mas não substitui carne, ovo ou whey para o músculo.' },
  creatina: { foodId: 'creatina', g: 3, ref: 'almoco', dica: 'Todo dia, inclusive sem treino. O horário não importa, o que importa é a constância.' },
  omega3: { foodId: 'omega3', g: 2, ref: 'almoco', dica: 'Tome junto com uma refeição que tenha gordura para absorver melhor.' },
  vitD: { foodId: 'vitD', g: 1, ref: 'almoco', dica: 'Junto com a refeição principal (precisa de gordura para absorver).' },
  multivit: { foodId: 'multivit', g: 1, ref: 'cafe', dica: 'Junto com o café da manhã costuma enjoar menos.' },
  ferro: { foodId: 'ferro', g: 1, ref: 'lancheManha', dica: 'Longe de leite, café e chá; com vitamina C (laranja, limão) absorve melhor.' },
  magnesio: { foodId: 'magnesio', g: 1, ref: 'jantar', dica: 'À noite pode ajudar no relaxamento e no sono.' },
  cafeina: { foodId: 'cafeina', g: 1, ref: 'lancheTarde', dica: 'Uns 30 a 60 minutos antes do treino. Evite depois das 16h para não atrapalhar o sono.' },
  preTreino: { foodId: 'preTreino', g: 10, ref: 'lancheTarde', dica: 'Antes do treino. Muitos têm cafeína: cuidado com o horário.' },
};

/** Itens de suplemento por refeição: [{ refeicao, foodId, g }] dos que estão ativos. */
export function suplementosPorRefeicao(lista = []) {
  const out = {};
  for (const s of lista) if (s && s.ativo !== false && s.foodId && s.g > 0) (out[s.refeicao] ||= []).push({ foodId: s.foodId, g: Number(s.g) });
  return out;
}

/**
 * Sugestões do nutri conforme o perfil. Não substituem um profissional.
 * ctx: { objetivo, treinosSemana, caneta, alergias[], restricoes[], naoComePeixe, ja: Set(tipos que já toma) }
 */
export function sugerirSuplementos(ctx) {
  const ja = ctx.ja || new Set();
  const al = new Set([...(ctx.alergias || []), ...(ctx.restricoes || [])]);
  const out = [];
  const add = (tipo, porque) => { if (!ja.has(tipo) && !out.some((x) => x.tipo === tipo)) out.push({ tipo, porque }); };
  const semLeite = al.has('lactose') || al.has('leite') || al.has('vegana');
  const massa = ['ganhar', 'recompor', 'tonificar'].includes(ctx.objetivo);
  if (ctx.treinosSemana >= 2 || massa) add('creatina', 'Você treina com frequência: 3 g de creatina por dia é o suplemento com mais evidência para força e massa magra, e é seguro para a maioria das pessoas.');
  if (ctx.caneta) add(semLeite ? 'albumina' : 'whey', 'Com a caneta a fome cai e fica difícil bater a proteína só com comida. Uma dose ajuda a proteger os músculos.');
  if (['perder', 'recompor'].includes(ctx.objetivo) && ctx.treinosSemana >= 2) add(semLeite ? 'albumina' : 'whey', 'Em déficit e treinando, a proteína alta preserva a massa magra. Uma dose no pós-treino facilita.');
  if (massa && ctx.objetivo !== 'recompor') add(semLeite ? 'albumina' : 'whey', 'Para ganhar massa, uma dose ajuda a fechar a proteína do dia.');
  if (ctx.naoComePeixe || al.has('peixe') || al.has('vegana')) add('omega3', 'Você quase não come peixe: o ômega 3 ajuda o coração e a inflamação.');
  if (al.has('vegana') || al.has('vegetariana')) out.push({ tipo: null, porque: 'Na alimentação vegetariana ou vegana, a vitamina B12 costuma precisar de suplemento. Confirme com exame e um profissional.' });
  return out;
}

/**
 * Suplemento que a pessoa cadastrou à mão (fora da lista do app).
 * Vira um "alimento" só para o cardápio: 1 unidade = 1 dose, com kcal e proteína por dose (opcionais).
 * Guardado em state.suplementos como { tipo: 'c_sp…', foodId: igual, manual: { nome, unidade, kcal, p, c, f }, g, refeicao, ativo }.
 */
export function suplementoManualFood(s) {
  const m = s?.manual;
  if (!m?.nome) return null;
  const n = (v) => Math.max(0, Number(v) || 0) * 100;
  return {
    id: s.foodId, nome: String(m.nome), grupo: 'outros', suplementoManual: true,
    kcal: n(m.kcal), p: n(m.p), c: n(m.c), f: n(m.f),
    unidade: { nome: String(m.unidade || 'dose'), g: 1 },
  };
}

/** Registra os suplementos manuais na tabela (só no índice, não aparecem na lista de alimentos). */
export function registrarSuplementosManuais(lista = [], foodById) {
  for (const s of lista) { const f = suplementoManualFood(s); if (f) foodById[f.id] = f; }
}
