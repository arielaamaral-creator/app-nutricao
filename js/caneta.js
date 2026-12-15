// Canetas emagrecedoras (GLP-1/GIP: semaglutida, tirzepatida, liraglutida...).
// Base: recomendações conjuntas de 2025 (ACLM, ASN, OMA, TOS): proteína alta para proteger a massa magra,
// refeições menores e frequentes, hidratação, fibras, menos gordura e fritura (náusea), treino de força.

export const REMEDIOS = ['Ozempic / Wegovy (semaglutida)', 'Mounjaro (tirzepatida)', 'Saxenda / Victoza (liraglutida)', 'Outro'];

export const SINTOMAS_CANETA = {
  semFome: { nome: 'Sem fome', emoji: '🫥' },
  nausea: { nome: 'Enjoo', emoji: '🤢' },
  constipacao: { nome: 'Intestino preso', emoji: '🧱' },
  refluxo: { nome: 'Azia / refluxo', emoji: '🔥' },
  saciedade: { nome: 'Enche rápido', emoji: '🎈' },
  fraqueza: { nome: 'Fraqueza / tontura', emoji: '😵‍💫' },
};

const dias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

/** Dias desde a última aplicação (semanal), pelo dia da semana combinado. */
export function diasDaDose(caneta, date) {
  if (!caneta?.usa || caneta.diaDose === undefined || caneta.diaDose === '' || caneta.diaria) return null;
  const wd = new Date(date + 'T12:00:00').getDay();
  return (wd - Number(caneta.diaDose) + 7) % 7;
}

/**
 * Como o dia se adapta para quem usa a caneta.
 * Metas: proteína mínima de 1,6 g/kg; gordura mais baixa nos 2 dias após a dose (náusea);
 * calorias nunca abaixo do piso (o remédio já corta a fome, o plano não aperta mais).
 */
export function adaptacaoCaneta(caneta, date, sintomas = []) {
  if (!caneta?.usa) return null;
  const s = new Set(sintomas);
  const d = diasDaDose(caneta, date);
  const posDose = d !== null && d <= 1;
  const dicas = [];
  if (posDose) dicas.push(d === 0 ? 'Dia da aplicação: refeições pequenas, comidas leves e frias costumam enjoar menos.' : 'Um dia depois da aplicação é quando mais enjoa: prato pequeno, pouca gordura e sem fritura.');
  dicas.push('Proteína primeiro: comece o prato pela carne, ovo, frango ou iogurte. Ela protege seus músculos enquanto você emagrece.');
  if (s.has('semFome') || s.has('saciedade')) dicas.push('Mesmo sem fome, não pule refeições: faça porções pequenas a cada 3 horas. Comer pouco demais faz perder músculo, não só gordura.');
  if (s.has('nausea')) dicas.push('Para o enjoo: coma devagar, pare ao primeiro sinal de saciedade, evite gordura e cheiro forte, e tome água gelada ou chá de gengibre aos goles.');
  if (s.has('constipacao')) dicas.push('Intestino preso: pelo menos 2 litros de água, fibras todo dia (aveia, chia, frutas com casca, legumes) e movimento.');
  if (s.has('refluxo')) dicas.push('Azia: não deite logo depois de comer, jante mais cedo e leve, e diminua café, refrigerante e fritura.');
  if (s.has('fraqueza')) dicas.push('Fraqueza ou tontura: beba água, não fique muitas horas sem comer e fale com seu médico se continuar.');
  dicas.push('Treino de força 2 a 3 vezes por semana ajuda a manter a massa magra durante o tratamento.');
  return { posDose, dose: d, fatorGordura: posDose || s.has('nausea') || s.has('refluxo') ? 0.75 : 1, dicas, aguaExtra: s.has('constipacao') ? 500 : 0 };
}

/** Aplica nas metas do dia: piso de proteína, gordura menor quando enjoa, piso de calorias. */
export function metasCaneta(t, ad, peso, tmb, sexo) {
  if (!ad) return t;
  let { kcal, p, c, f } = t;
  const pMin = 1.6 * peso;
  if (p < pMin) { c = Math.max(50, c - (pMin - p)); p = pMin; }
  if (ad.fatorGordura < 1) { const nf = f * ad.fatorGordura; c += ((f - nf) * 9) / 4; f = nf; }
  const piso = Math.max(tmb || 0, sexo === 'M' ? 1500 : 1200);
  if (kcal < piso) { c += (piso - kcal) / 4; kcal = piso; }
  return { ...t, kcal, p, c, f, caneta: true };
}
