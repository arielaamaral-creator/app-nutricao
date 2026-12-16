// Canetas emagrecedoras (GLP-1/GIP: semaglutida, tirzepatida, liraglutida...).
// Base: recomendações conjuntas de 2025 (ACLM, ASN, OMA, TOS): proteína alta para proteger a massa magra,
// refeições menores e frequentes, hidratação, fibras, menos gordura e fritura (náusea), treino de força.

export const REMEDIOS = ['Ozempic / Wegovy (semaglutida)', 'Mounjaro (tirzepatida)', 'Saxenda / Victoza (liraglutida)', 'Outro'];

// Efeitos mais relatados nas bulas (FDA/Anvisa) e estudos de cada remédio. A ordem de COMUNS segue a frequência.
// Tirzepatida (Mounjaro): enjoo, diarreia, falta de apetite, vômito, intestino preso, má digestão, dor de barriga,
// e com menos frequência arroto, gases e estufamento, refluxo. Semaglutida: enjoo, diarreia, vômito, intestino preso,
// dor de barriga, dor de cabeça, cansaço, má digestão, tontura, estufamento, arroto, gases, refluxo, queda de cabelo (Wegovy).
// Liraglutida: enjoo, diarreia, intestino preso, vômito, dor de cabeça, má digestão, cansaço, tontura, dor de barriga.
export const SINTOMAS_CANETA = {
  semFome: { nome: 'Sem fome', emoji: '🫥' },
  saciedade: { nome: 'Enche rápido', emoji: '🎈' },
  nausea: { nome: 'Enjoo', emoji: '🤢' },
  vomito: { nome: 'Vômito', emoji: '🤮' },
  gases: { nome: 'Gases / estufamento', emoji: '💨' },
  arroto: { nome: 'Arroto (às vezes com gosto de ovo)', emoji: '🫧' },
  diarreia: { nome: 'Diarreia', emoji: '🚽' },
  constipacao: { nome: 'Intestino preso', emoji: '🧱' },
  dorBarriga: { nome: 'Dor ou cólica na barriga', emoji: '😣' },
  refluxo: { nome: 'Azia / refluxo / má digestão', emoji: '🔥' },
  dorCabeca: { nome: 'Dor de cabeça', emoji: '🤕' },
  cansaco: { nome: 'Cansaço', emoji: '🥱' },
  fraqueza: { nome: 'Fraqueza / tontura', emoji: '😵‍💫' },
  cabelo: { nome: 'Queda de cabelo', emoji: '💇‍♀️' },
  pele: { nome: 'Vermelhidão no local da aplicação', emoji: '📍' },
};

/** Sintomas mais comuns de cada remédio (aparecem primeiro, com destaque). */
export const COMUNS = {
  'Mounjaro (tirzepatida)': ['nausea', 'diarreia', 'semFome', 'constipacao', 'refluxo', 'vomito', 'dorBarriga', 'gases', 'arroto'],
  'Ozempic / Wegovy (semaglutida)': ['nausea', 'diarreia', 'vomito', 'constipacao', 'dorBarriga', 'dorCabeca', 'cansaco', 'refluxo', 'gases', 'arroto'],
  'Saxenda / Victoza (liraglutida)': ['nausea', 'diarreia', 'constipacao', 'vomito', 'dorCabeca', 'refluxo', 'cansaco', 'fraqueza'],
};

/** Lista de sintomas na ordem certa para o remédio: os comuns dele primeiro. */
export function sintomasDoRemedio(remedio) {
  const comuns = COMUNS[remedio] || [];
  const resto = Object.keys(SINTOMAS_CANETA).filter((k) => !comuns.includes(k));
  return { comuns: comuns.filter((k) => SINTOMAS_CANETA[k]), resto };
}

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
  // Primeiro o que ela marcou hoje, depois as dicas gerais.
  if (s.has('gases')) dicas.push('Gases e estufamento: o remédio deixa a digestão mais lenta e a comida fica mais tempo parada. Coma devagar e mastigue bem, evite refrigerante e água com gás, canudo e chiclete, e adoçantes como xilitol, sorbitol e maltitol (balas e chocolates "zero"). Hoje prefira legumes cozidos a crus e porções menores de feijão, repolho, brócolis, couve-flor e cebola crua (deixar o feijão de molho e trocar a água ajuda). Uma caminhada de 10 minutos depois de comer e chá de hortelã, erva-doce ou gengibre aliviam.');
  if (s.has('arroto')) dicas.push('Arroto: refeições pequenas, comer devagar e sem falar muito enquanto mastiga, nada de gás nem canudo. Arroto com gosto de ovo costuma vir de refeição grande e muito proteica parada no estômago: divida a proteína ao longo do dia e evite deitar depois de comer.');
  if (s.has('semFome') || s.has('saciedade')) dicas.push('Mesmo sem fome, não pule refeições: faça porções pequenas a cada 3 horas. Comer pouco demais faz perder músculo, não só gordura.');
  if (s.has('nausea')) dicas.push('Para o enjoo: coma devagar, pare ao primeiro sinal de saciedade, evite gordura e cheiro forte, e tome água gelada ou chá de gengibre aos goles.');
  if (s.has('vomito')) dicas.push('Vômito: espere o estômago acalmar e volte com goles pequenos de água, água de coco ou soro. Depois, comidas secas e simples (torrada, bolacha de água, banana, arroz). Se vomitar várias vezes, não conseguir beber nada ou tiver dor forte na barriga, procure seu médico ou um pronto-atendimento.');
  if (s.has('diarreia')) dicas.push('Diarreia: beba bastante líquido (água, água de coco, soro caseiro) para repor o que perde. Prefira arroz, batata, banana, maçã sem casca, frango e ovo cozidos; diminua gordura, fritura, leite, café e adoçantes. Se durar mais de 2 dias ou tiver sangue, fale com o médico.');
  if (s.has('constipacao')) dicas.push('Intestino preso: pelo menos 2 litros de água, fibras todo dia (aveia, chia, frutas com casca, ameixa, mamão, legumes) e movimento.');
  if (s.has('dorBarriga')) dicas.push('Dor de barriga: refeições pequenas e leves. Dor forte e contínua na parte de cima da barriga (que pode ir para as costas), com ou sem vômito, precisa de avaliação médica no mesmo dia.');
  if (s.has('refluxo')) dicas.push('Azia ou má digestão: não deite logo depois de comer, jante mais cedo e leve, e diminua café, refrigerante, fritura e molho de tomate.');
  if (s.has('dorCabeca')) dicas.push('Dor de cabeça costuma vir de pouca água e pouca comida: beba água ao longo do dia e não fique muitas horas sem comer.');
  if (s.has('cansaco')) dicas.push('Cansaço: confira se está comendo o suficiente e batendo a proteína e a água do dia. Durma bem. Se continuar, vale fazer exames com o médico (ferro, B12, vitamina D).');
  if (s.has('fraqueza')) dicas.push('Fraqueza ou tontura: beba água, não fique muitas horas sem comer e fale com seu médico se continuar.');
  if (s.has('cabelo')) dicas.push('Queda de cabelo é comum quando se perde peso rápido. Proteína todo dia, ferro (carne, feijão com fruta cítrica), zinco e biotina vêm da comida. Costuma melhorar quando o peso estabiliza; se assustar, fale com o médico ou dermatologista.');
  if (s.has('pele')) dicas.push('Local da aplicação: troque o lugar a cada dose (barriga, coxa, braço) e não aplique em pele irritada. Se inchar muito ou doer, fale com o médico.');
  if (posDose) dicas.push(d === 0 ? 'Dia da aplicação: refeições pequenas, comidas leves e frias costumam enjoar menos.' : 'Um dia depois da aplicação é quando mais enjoa: prato pequeno, pouca gordura e sem fritura.');
  dicas.push('Proteína primeiro: comece o prato pela carne, ovo, frango ou iogurte. Ela protege seus músculos enquanto você emagrece.');
  dicas.push('Treino de força 2 a 3 vezes por semana ajuda a manter a massa magra durante o tratamento.');
  return { posDose, dose: d, fatorGordura: posDose || ['nausea', 'refluxo', 'vomito', 'diarreia', 'arroto'].some((k) => s.has(k)) ? 0.75 : 1, dicas, aguaExtra: s.has('diarreia') || s.has('vomito') ? 750 : s.has('constipacao') ? 500 : 0 };
}

/** Aplica nas metas do dia: piso de proteína, gordura menor quando enjoa, piso de calorias. */
// peso = peso de referência (ajustado quando o IMC passa de 25), não o peso total.
export function metasCaneta(t, ad, peso, sexo) {
  if (!ad) return t;
  let { kcal, p, c, f } = t;
  const pMin = 1.6 * peso;
  if (p < pMin) { c = Math.max(50, c - (pMin - p)); p = pMin; }
  if (ad.fatorGordura < 1) { const nf = f * ad.fatorGordura; c += ((f - nf) * 9) / 4; f = nf; }
  const piso = sexo === 'M' ? 1500 : 1200;
  if (kcal < piso) { c += (piso - kcal) / 4; kcal = piso; }
  return { ...t, kcal, p, c, f, caneta: true };
}
