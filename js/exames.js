// Exame de sangue → ajuste dos ALIMENTOS do cardápio.
// O app NÃO dá diagnóstico, NÃO indica suplemento nem dose. Ele só compara cada resultado com a
// faixa de referência (a do laboratório, quando dá para ler; senão uma faixa comum para adultos)
// e, quando um nutriente está abaixo ou acima, passa a escolher mais (ou menos) alimentos ligados a ele.
// Qualquer resultado fora da faixa vem com o aviso para conversar com médico ou nutricionista.
//
// Privacidade: o exame fica SÓ no aparelho (state.exames, fora da sincronização: ver js/sync.js).
// Pelo nutri na IA, a pessoa anexa o exame na conversa; o servidor recebe só o "foco"
// (ex.: ferro, vitamina D), nunca os valores, e o app guarda em state.exames.ia.

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ---------- O que muda no cardápio ----------
// favorecer: aparece mais vezes quando estiver entre as opções da refeição.
// reduzir: sai das opções quando houver outra que faça sentido no lugar.
export const FOCOS = {
  ferro: {
    nome: 'Ferro', emoji: '🩸',
    favorecer: ['patinho', 'carneMoida', 'alcatra', 'figado', 'feijaoPreto', 'feijaoCarioca', 'lentilha', 'graoBico', 'ovo', 'couve', 'espinafre', 'laranja', 'kiwi', 'goiaba', 'mexerica', 'morango'],
    reduzir: [],
    dicas: [
      'Coloque uma fruta com vitamina C perto do almoço e do jantar (laranja, acerola, kiwi, goiaba, mexerica): ela ajuda o corpo a aproveitar o ferro do feijão e das folhas.',
      'Café, chá preto e leite atrapalham a absorção do ferro: deixe para 1 hora antes ou depois das refeições principais.',
      'Carne vermelha magra 3 a 4 vezes na semana, feijão ou lentilha todo dia e folhas verde-escuras (couve, espinafre).',
    ],
  },
  b12: {
    nome: 'Vitamina B12', emoji: '🥩',
    favorecer: ['patinho', 'carneMoida', 'alcatra', 'figado', 'sardinha', 'salmao', 'atum', 'ovo', 'iogurte', 'leite', 'minas', 'mucarela'],
    reduzir: [],
    dicas: [
      'A B12 vem de alimentos de origem animal: carnes, peixes (sardinha e salmão são ótimos), ovos, leite e queijos.',
      'Se você é vegetariana ou vegana, a comida sozinha quase nunca basta: converse com um profissional.',
    ],
  },
  vitD: {
    nome: 'Vitamina D', emoji: '☀️',
    favorecer: ['salmao', 'sardinha', 'atumOleo', 'ovo', 'leite', 'iogurte'],
    reduzir: [],
    dicas: [
      'Poucos alimentos têm vitamina D. A maior fonte é o sol: uns 15 a 20 minutos com braços e pernas de fora, sem protetor, fora do horário mais forte, na maioria dos dias (se sua pele permitir).',
      'Peixes gordos (salmão, sardinha) 2 vezes na semana e ovos com gema ajudam.',
    ],
  },
  folato: {
    nome: 'Ácido fólico', emoji: '🥬',
    favorecer: ['feijaoCarioca', 'feijaoPreto', 'lentilha', 'graoBico', 'espinafre', 'couve', 'brocolis', 'laranja', 'abacate', 'mamao'],
    reduzir: [],
    dicas: ['Feijões, lentilha, grão-de-bico e folhas verde-escuras são as melhores fontes. Folhas cruas (salada) perdem menos folato do que cozidas.'],
  },
  calcio: {
    nome: 'Cálcio', emoji: '🥛',
    favorecer: ['leite', 'iogurte', 'iogurteGrego', 'minas', 'mucarela', 'ricota', 'sardinha', 'couve', 'brocolis'],
    reduzir: [],
    dicas: ['Leite, iogurte e queijos são as fontes mais fáceis. Sardinha com espinha, couve e brócolis também contam.'],
  },
  magnesio: {
    nome: 'Magnésio', emoji: '🥜',
    favorecer: ['castanha', 'amendoa', 'caju', 'aveia', 'feijaoPreto', 'espinafre', 'banana', 'abacate', 'chia'],
    reduzir: [],
    dicas: ['Castanhas, aveia, feijão, folhas verde-escuras, banana e abacate são ricos em magnésio.'],
  },
  zinco: {
    nome: 'Zinco', emoji: '🦪',
    favorecer: ['patinho', 'alcatra', 'carneMoida', 'frango', 'ovo', 'castanha', 'caju', 'graoBico', 'feijaoCarioca', 'aveia'],
    reduzir: [],
    dicas: ['Carnes, ovos, castanhas e leguminosas (grão-de-bico, feijão) são boas fontes de zinco.'],
  },
  potassio: {
    nome: 'Potássio', emoji: '🍌',
    favorecer: ['banana', 'batata', 'feijaoCarioca', 'abacate', 'laranja', 'mamao', 'batataDoce'],
    reduzir: [],
    dicas: ['Banana, batata, feijão, abacate, laranja e mamão têm bastante potássio.'],
  },
  glicemia: {
    nome: 'Açúcar no sangue', emoji: '🍚',
    favorecer: ['arrozInt', 'macarraoInt', 'aveia', 'feijaoCarioca', 'feijaoPreto', 'lentilha', 'graoBico', 'batataDoce', 'quinoa', 'paoIntegral', 'chia', 'linhaca', 'castanha', 'maca', 'pera', 'morango', 'kiwi'],
    reduzir: ['arroz', 'paoFrances', 'tapioca', 'flocosMilho', 'granola', 'farinhaMandioca', 'biscoitoArroz', 'melancia'],
    dicas: [
      'Coma na ordem: salada e legumes primeiro, depois a proteína e por último o carboidrato. Isso ajuda o açúcar a subir mais devagar.',
      'Carboidrato sempre acompanhado de proteína ou fibra (pão com ovo, fruta com iogurte ou castanhas).',
      'Prefira versões integrais e a fruta inteira em vez do suco.',
    ],
  },
  colesterol: {
    nome: 'Colesterol', emoji: '🫀',
    favorecer: ['aveia', 'feijaoCarioca', 'feijaoPreto', 'lentilha', 'graoBico', 'azeite', 'abacate', 'castanha', 'nozes', 'amendoa', 'salmao', 'sardinha', 'chia', 'linhaca', 'tilapia', 'frango', 'maca'],
    reduzir: ['manteiga', 'leiteIntegral', 'oleoCoco', 'parmesao', 'coxaFrango', 'peru', 'mucarela'],
    dicas: [
      'A fibra da aveia e dos feijões ajuda a baixar o colesterol: aveia no café quase todo dia é um bom hábito.',
      'Troque gordura de manteiga, queijos amarelos, embutidos e frituras por azeite, abacate, castanhas e peixes.',
    ],
  },
  hdl: {
    nome: 'Colesterol bom (HDL)', emoji: '🫒',
    favorecer: ['azeite', 'abacate', 'castanha', 'nozes', 'amendoa', 'salmao', 'sardinha', 'chia', 'linhaca'],
    reduzir: [],
    dicas: ['Gorduras boas (azeite, abacate, castanhas, peixes) ajudam, mas o que mais sobe o HDL é se mexer: atividade física na maioria dos dias.'],
  },
  trigliceridios: {
    nome: 'Triglicerídeos', emoji: '🐟',
    favorecer: ['salmao', 'sardinha', 'chia', 'linhaca', 'nozes', 'aveia', 'feijaoCarioca', 'lentilha', 'azeite'],
    reduzir: ['granola', 'flocosMilho', 'paoFrances', 'tapioca', 'acai', 'farinhaMandioca'],
    dicas: [
      'Açúcar, doces, sucos (mesmo naturais), refrigerante e bebida alcoólica são o que mais sobe os triglicerídeos.',
      'Peixes gordos 2 vezes na semana, chia e linhaça ajudam.',
    ],
  },
  acidoUrico: {
    nome: 'Ácido úrico', emoji: '💧',
    favorecer: ['leite', 'iogurte', 'minas', 'cottage', 'ovo', 'frango'],
    reduzir: ['figado', 'sardinha', 'camarao', 'atumOleo'],
    dicas: [
      'Beba bastante água ao longo do dia.',
      'Vísceras (fígado), frutos do mar, cerveja e bebidas açucaradas são os que mais aumentam o ácido úrico.',
    ],
  },
};

// ---------- Marcadores do exame ----------
// ref: faixa comum para adultos, usada quando o laudo não traz a do laboratório.
// baixo/alto: foco de alimentação (ou null = só o aviso para conversar com o médico).
// medico: bem fora a partir de [abaixo de, acima de] (aviso mais forte).
export const MARCADORES = [
  { id: 'hemoglobina', nome: 'Hemoglobina', un: 'g/dL', re: /\bhemoglobina\b(?!\s*(glicada|glicosilada|a1c|corpuscular|fetal))/, nao: /corpuscular|concentracao|glicad|glicosil|hcm|chcm/, ref: { F: [12, 16], M: [13.5, 17.5] }, baixo: ['ferro', 'b12', 'folato'], alto: null, medico: [10, 18.5], oque: 'Mostra se o sangue carrega bem o oxigênio. Baixa costuma ter a ver com ferro, B12 ou ácido fólico.' },
  { id: 'ferritina', nome: 'Ferritina', un: 'ng/mL', re: /\bferritina\b/, ref: { F: [15, 150], M: [30, 400] }, baixo: ['ferro'], alto: null, medico: [10, 500], oque: 'É o "estoque" de ferro do corpo.' },
  { id: 'ferro', nome: 'Ferro sérico', un: 'µg/dL', re: /\bferro\b(?!\s*(total|ligacao))/, nao: /capacidade|ligacao|saturacao|transferrina/, ref: { F: [37, 145], M: [59, 158] }, baixo: ['ferro'], alto: null, oque: 'Ferro que está circulando no sangue naquele momento.' },
  { id: 'b12', nome: 'Vitamina B12', un: 'pg/mL', re: /vitamina\s*b\s*-?12|cobalamina|\bb12\b/, ref: { F: [200, 900], M: [200, 900] }, baixo: ['b12'], alto: null, medico: [150, 2000], oque: 'Importante para o sangue, os nervos e a energia.' },
  { id: 'folato', nome: 'Ácido fólico', un: 'ng/mL', re: /acido\s*folico|\bfolato\b/, ref: { F: [3.9, 20], M: [3.9, 20] }, baixo: ['folato'], alto: null, oque: 'Vitamina do complexo B importante para formar células novas.' },
  { id: 'vitD', nome: 'Vitamina D', un: 'ng/mL', re: /vitamina\s*d\b|25\s*-?\s*hidroxi|25\s*-?\s*\(?oh\)?\s*d|\b25\s*oh\b/, ref: { F: [20, 100], M: [20, 100] }, baixo: ['vitD'], alto: null, medico: [12, 100], oque: 'Ajuda ossos, músculos e imunidade. Vem mais do sol do que da comida.' },
  { id: 'glicose', nome: 'Glicose em jejum', un: 'mg/dL', re: /\bglicose\b|\bglicemia\b(?!\s*media)/, nao: /glicad|glicosil|media estimada|urina/, ref: { F: [70, 99], M: [70, 99] }, baixo: null, alto: ['glicemia'], medico: [60, 125], oque: 'Açúcar no sangue em jejum.' },
  { id: 'hba1c', nome: 'Hemoglobina glicada', un: '%', re: /hemoglobina\s*glica|glicohemoglobina|hb\s*a1c|\ba1c\b|glicosilada/, nao: /glicemia media/, ref: { F: [4, 5.6], M: [4, 5.6] }, baixo: null, alto: ['glicemia'], medico: [3, 6.4], refFixa: true, oque: 'Média do açúcar no sangue dos últimos 2 a 3 meses.' },
  { id: 'insulina', nome: 'Insulina', un: 'µUI/mL', re: /\binsulina\b/, nao: /resistencia|homa|anticorpo/, ref: { F: [2, 25], M: [2, 25] }, baixo: null, alto: ['glicemia'], oque: 'Hormônio que leva o açúcar do sangue para dentro das células.' },
  { id: 'colTotal', nome: 'Colesterol total', un: 'mg/dL', re: /colesterol\s*total/, ref: { F: [0, 190], M: [0, 190] }, baixo: null, alto: ['colesterol'], medico: [0, 300], refFixa: true, oque: 'Soma do colesterol bom e do ruim.' },
  { id: 'ldl', nome: 'Colesterol LDL', un: 'mg/dL', re: /\bldl\b/, nao: /nao\s*-?\s*hdl|vldl/, ref: { F: [0, 130], M: [0, 130] }, baixo: null, alto: ['colesterol'], medico: [0, 190], refFixa: true, oque: 'O colesterol "ruim", que pode se acumular nos vasos.' },
  { id: 'hdl', nome: 'Colesterol HDL', un: 'mg/dL', re: /\bhdl\b/, nao: /nao\s*-?\s*hdl|nao hdl/, ref: { F: [40, 999], M: [40, 999] }, baixo: ['hdl'], alto: null, refFixa: true, oque: 'O colesterol "bom", que ajuda a limpar os vasos.' },
  { id: 'trig', nome: 'Triglicerídeos', un: 'mg/dL', re: /triglicer[ií]d|triglic/, ref: { F: [0, 150], M: [0, 150] }, baixo: null, alto: ['trigliceridios'], medico: [0, 400], refFixa: true, oque: 'Gordura no sangue que sobe com açúcar, álcool e excesso de carboidrato refinado.' },
  { id: 'acidoUrico', nome: 'Ácido úrico', un: 'mg/dL', re: /acido\s*urico/, ref: { F: [2.4, 6], M: [3.4, 7] }, baixo: null, alto: ['acidoUrico'], medico: [0, 9], oque: 'Resto da digestão de algumas proteínas; alto pode causar dor nas articulações.' },
  { id: 'calcio', nome: 'Cálcio', un: 'mg/dL', re: /\bcalcio\b/, nao: /ionico|ionizado|urina/, ref: { F: [8.5, 10.5], M: [8.5, 10.5] }, baixo: ['calcio'], alto: null, oque: 'Mineral dos ossos, músculos e nervos.' },
  { id: 'magnesio', nome: 'Magnésio', un: 'mg/dL', re: /\bmagnesio\b/, ref: { F: [1.6, 2.6], M: [1.6, 2.6] }, baixo: ['magnesio'], alto: null, oque: 'Ajuda músculos, sono e energia.' },
  { id: 'zinco', nome: 'Zinco', un: 'µg/dL', re: /\bzinco\b/, ref: { F: [70, 120], M: [70, 120] }, baixo: ['zinco'], alto: null, oque: 'Ajuda a imunidade, a pele e a cicatrização.' },
  { id: 'potassio', nome: 'Potássio', un: 'mEq/L', re: /\bpotassio\b/, ref: { F: [3.5, 5.1], M: [3.5, 5.1] }, baixo: ['potassio'], alto: null, medico: [3, 5.5], oque: 'Mineral importante para o coração e os músculos.' },
  { id: 'sodio', nome: 'Sódio', un: 'mEq/L', re: /\bsodio\b/, ref: { F: [135, 145], M: [135, 145] }, baixo: null, alto: null, oque: 'Equilíbrio de água e sal do corpo.' },
  { id: 'tsh', nome: 'TSH (tireoide)', un: 'µUI/mL', re: /\btsh\b|tireoestimulante|tireotrofina/, ref: { F: [0.4, 4.5], M: [0.4, 4.5] }, baixo: null, alto: null, oque: 'Mostra como está a tireoide.' },
  { id: 'creatinina', nome: 'Creatinina', un: 'mg/dL', re: /\bcreatinina\b/, nao: /clearance|depuracao|urina/, ref: { F: [0.5, 1.1], M: [0.7, 1.3] }, baixo: null, alto: null, oque: 'Mostra como os rins estão filtrando. Quem treina e toma creatina pode ter um pouco mais alto.' },
  { id: 'tgo', nome: 'TGO (fígado)', un: 'U/L', re: /\btgo\b|\bast\b|aspartato/, ref: { F: [5, 40], M: [5, 40] }, baixo: null, alto: null, oque: 'Enzima do fígado (e dos músculos).' },
  { id: 'tgp', nome: 'TGP (fígado)', un: 'U/L', re: /\btgp\b|\balt\b|alanina/, ref: { F: [7, 56], M: [7, 56] }, baixo: null, alto: null, oque: 'Enzima do fígado.' },
  { id: 'albumina', nome: 'Albumina', un: 'g/dL', re: /\balbumina\b/, nao: /urina|micro/, ref: { F: [3.5, 5.2], M: [3.5, 5.2] }, baixo: null, alto: null, oque: 'Proteína do sangue feita pelo fígado.' },
];
export const MARCADOR_BY_ID = Object.fromEntries(MARCADORES.map((m) => [m.id, m]));

const sx = (sexo) => (sexo === 'M' ? 'M' : 'F');
const r1 = (x) => Math.round(x * 100) / 100;

/** Faixa usada: a do laboratório (se a pessoa tem) ou a comum do app. */
export function faixaDe(res, sexo) {
  const m = MARCADOR_BY_ID[res.marcador];
  const pad = m?.ref[sx(sexo)] || [null, null];
  const min = res.min != null && res.min !== '' && !Number.isNaN(Number(res.min)) ? Number(res.min) : pad[0];
  const max = res.max != null && res.max !== '' && !Number.isNaN(Number(res.max)) ? Number(res.max) : pad[1];
  return { min, max, doLab: res.min != null && res.min !== '' || res.max != null && res.max !== '' };
}

/** Situação de um resultado: { status: baixo|ok|alto, bemFora, min, max }. */
export function avaliarResultado(res, sexo) {
  const v = Number(res.valor);
  const { min, max, doLab } = faixaDe(res, sexo);
  if (!(v >= 0) || res.valor === '' || res.valor == null) return { status: null, min, max, doLab };
  let status = 'ok';
  if (min != null && min > 0 && v < min) status = 'baixo';
  else if (max != null && max < 999 && v > max) status = 'alto';
  const m = MARCADOR_BY_ID[res.marcador];
  let bemFora = false;
  if (status === 'baixo') bemFora = m?.medico?.[0] > 0 && !doLab ? v < m.medico[0] : v < min * 0.8;
  if (status === 'alto') bemFora = m?.medico?.[1] && !doLab ? v > m.medico[1] : v > max * 1.25;
  return { status, bemFora, min, max, doLab };
}

/**
 * Analisa um exame: cada resultado com a situação, os focos de alimentação e os avisos.
 * exame: { data, resultados: [{ marcador, valor, unidade, min, max }] }
 */
export function analisarExame(exame, sexo) {
  const itens = [];
  const focos = new Map(); // id → [marcadores]
  for (const r of exame?.resultados || []) {
    const m = MARCADOR_BY_ID[r.marcador];
    if (!m) continue;
    const a = avaliarResultado(r, sexo);
    if (!a.status) continue;
    const f = a.status === 'baixo' ? m.baixo : a.status === 'alto' ? m.alto : null;
    for (const id of f || []) { if (!focos.has(id)) focos.set(id, []); focos.get(id).push(m.nome); }
    itens.push({ ...r, m, ...a, focos: f || [] });
  }
  const fora = itens.filter((i) => i.status !== 'ok');
  return {
    itens,
    fora,
    focos: [...focos.entries()].map(([id, por]) => ({ id, ...FOCOS[id], por })),
    bemFora: fora.some((i) => i.bemFora),
  };
}

const mesesEntre = (a, b) => (new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / (30.4 * 86400000);

/** Exame mais recente (por data). */
export function ultimoExame(state) {
  return [...(state.exames?.lista || [])].sort((a, b) => String(a.data).localeCompare(String(b.data))).pop() || null;
}

/**
 * Focos que valem para o cardápio: os do exame mais recente (até 12 meses) + os combinados com o nutri na IA.
 * Devolve { ids: [...], favorecer: [...foodIds], reduzir: [...foodIds] } ou null.
 */
export function focoDoCardapio(state, hoje = new Date().toISOString().slice(0, 10)) {
  const E = state.exames;
  if (!E || E.ativo === false) return null;
  const ids = new Set();
  const ult = ultimoExame(state);
  if (ult && mesesEntre(ult.data, hoje) <= 12) for (const f of analisarExame(ult, state.profile?.sexo).focos) ids.add(f.id);
  for (const id of E.ia?.focos || []) if (FOCOS[id]) ids.add(id);
  if (!ids.size) return null;
  const fav = new Set(), red = new Set();
  for (const id of ids) { FOCOS[id].favorecer.forEach((x) => fav.add(x)); FOCOS[id].reduzir.forEach((x) => red.add(x)); }
  // Alimento que um foco pede mais e outro pede menos fica neutro.
  for (const x of [...fav]) if (red.has(x)) { fav.delete(x); red.delete(x); }
  return { ids: [...ids], favorecer: [...fav], reduzir: [...red] };
}

/**
 * Refeição com as opções ajustadas ao foco do exame (usado pelo planDay).
 * - tira das opções o que deve diminuir, se sobrar outra coisa;
 * - nos dias 1 e 2 de cada 3, usa só as opções que ajudam (quando há), para não ficar repetitivo.
 */
export function refeicaoComFoco(meal, foco, dn = 0) {
  if (!foco) return meal;
  const fav = new Set(foco.favorecer), red = new Set(foco.reduzir);
  const usarFav = dn % 3 !== 2;
  const slots = meal.slots.map((s) => {
    let op = s.opcoes.filter((id) => !red.has(id));
    if (!op.length) op = s.opcoes;
    const f = op.filter((id) => fav.has(id));
    if (usarFav && f.length) op = f;
    return op === s.opcoes ? s : { ...s, opcoes: op };
  });
  let combos = meal.combos;
  if (combos?.length) {
    const ids = (c) => Object.entries(c).filter(([k]) => !k.startsWith('_')).map(([, v]) => v);
    // O complemento (muçarela, manteiga...) é opcional: se deve diminuir, a combinação vai sem ele.
    combos = combos.map((c) => (c.comp && red.has(c.comp) ? Object.fromEntries(Object.entries(c).filter(([k]) => k !== 'comp')) : c));
    const semRed = combos.filter((c) => !ids(c).some((id) => red.has(id)));
    if (semRed.length >= 2) combos = semRed;
    const comFav = combos.filter((c) => ids(c).some((id) => fav.has(id)));
    if (usarFav && comFav.length >= 2) combos = comFav;
  }
  return { ...meal, slots, combos };
}

// ---------- Leitura do PDF do laboratório ----------
const NUM_RE = /(?<![\w/.,])(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)(?![\w/])/g;
function toNum(s) {
  s = String(s);
  if (/,/.test(s)) return parseFloat(s.replace(/\./g, '').replace(',', '.'));
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) return parseFloat(s.replace(/\./g, ''));
  return parseFloat(s);
}
const UN = { 'mg/dl': 'mg/dL', 'g/dl': 'g/dL', 'ng/ml': 'ng/mL', 'pg/ml': 'pg/mL', 'ug/dl': 'µg/dL', 'µg/dl': 'µg/dL', 'mcg/dl': 'µg/dL', 'meq/l': 'mEq/L', 'mmol/l': 'mmol/L', 'nmol/l': 'nmol/L', 'pmol/l': 'pmol/L', 'u/l': 'U/L', 'ui/ml': 'UI/mL', 'uui/ml': 'µUI/mL', 'µui/ml': 'µUI/mL', 'mui/l': 'mUI/L', '%': '%' };
const DATA_RE = /\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/g;
const HORA_RE = /\b\d{1,2}:\d{2}(:\d{2})?\b/g;

/** Faixa escrita no laudo: "70 a 99", "Inferior a 190", "Superior a 40", "< 5,7", "até 150". */
export function lerFaixa(txt) {
  const t = norm(txt).replace(DATA_RE, ' ');
  let m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:a|ate|-|–|e)\s*(\d+(?:[.,]\d+)?)/);
  if (m) {
    const a = toNum(m[1]), b = toNum(m[2]);
    if (b > a) return { min: a, max: b };
  }
  m = t.match(/(?:inferior a|menor (?:que|ou igual a)|abaixo de|ate|<=?|≤)\s*(\d+(?:[.,]\d+)?)/);
  if (m) return { min: null, max: toNum(m[1]) };
  m = t.match(/(?:superior a|maior (?:que|ou igual a)|acima de|>=?|≥)\s*(\d+(?:[.,]\d+)?)/);
  if (m) return { min: toNum(m[1]), max: null };
  return null;
}

/**
 * Lê o texto de um laudo e acha os resultados que o app conhece.
 * Devolve { data, resultados: [{ marcador, valor, unidade, min, max, linha }] }.
 * A pessoa sempre confere na tela antes de salvar (laudos têm formatos muito diferentes).
 */
export function lerLaudo(texto, sexo = 'F') {
  const linhas = String(texto || '').split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const N = linhas.map(norm);
  const achados = [];
  const usados = new Set();
  // Linha que começa um marcador (para não ler a faixa do exame seguinte).
  const marcaEm = N.map((l) => MARCADORES.find((m) => m.re.test(l) && !(m.nao && m.nao.test(l)))?.id || null);
  for (const m of MARCADORES) {
    for (let i = 0; i < N.length; i++) {
      if (marcaEm[i] !== m.id || usados.has(m.id)) continue;
      // Valor: primeiro número depois do nome (na mesma linha ou nas próximas), fora datas e horas.
      let valor = null, linhaV = -1, resto = '';
      for (let j = i; j < Math.min(N.length, i + 7); j++) {
        if (j > i && marcaEm[j] && marcaEm[j] !== m.id) break;
        let l = linhas[j].replace(DATA_RE, ' ').replace(HORA_RE, ' ');
        if (j === i) { const k = norm(l).search(m.re); const mm = norm(l).slice(k).match(m.re); l = l.slice(k + (mm ? mm[0].length : 0)); }
        const nl = norm(l);
        if (j > i && /refer|intervalo|desejavel|otimo|limitrofe|inferior a|superior a|metodo|material|amostra/.test(nl) && !/resultado/.test(nl)) continue;
        // Tira o nome do próprio marcador e coisas como "25-OH", "B12", "A1c".
        const limpo = nl.replace(/\b(b12|a1c|25\s*-?\s*\(?oh\)?|25\s*-?\s*hidroxi\w*|d3|d2|t4|t3)\b/g, ' ');
        const nums = [...limpo.matchAll(NUM_RE)];
        if (nums.length) {
          valor = toNum(nums[0][1]);
          linhaV = j;
          resto = limpo.slice(nums[0].index + nums[0][0].length);
          break;
        }
      }
      if (valor == null || !(valor >= 0)) continue;
      // Unidade logo depois do número.
      const un = (resto.match(/^\s*(mg\/dl|g\/dl|ng\/ml|pg\/ml|ug\/dl|µg\/dl|mcg\/dl|meq\/l|mmol\/l|nmol\/l|pmol\/l|u\/l|ui\/ml|µui\/ml|uui\/ml|mui\/l|%)/) || [])[1] || '';
      // Faixa: na mesma linha (depois do valor) ou nas linhas seguintes, de preferência a do sexo da pessoa.
      let faixa = null;
      if (!m.refFixa) {
        const cand = [];
        const fimBloco = (() => { for (let j = linhaV + 1; j < Math.min(N.length, linhaV + 10); j++) if (marcaEm[j] && marcaEm[j] !== m.id) return j; return Math.min(N.length, linhaV + 10); })();
        const r0 = lerFaixa(resto);
        if (r0) cand.push({ ...r0, s: '', t: resto });
        for (let j = linhaV + 1; j < fimBloco; j++) {
          const r = lerFaixa(N[j]);
          if (r) cand.push({ ...r, s: /femin|mulher/.test(N[j]) ? 'F' : /mascul|homem/.test(N[j]) ? 'M' : '', t: N[j] });
        }
        faixa = cand.find((c) => c.s === sx(sexo)) || cand.find((c) => !c.s) || null;
      }
      let v = valor, min = faixa?.min ?? null, max = faixa?.max ?? null, unidade = UN[un] || un;
      // Vitamina D em nmol/L: converte para ng/mL (÷ 2,5); a faixa só se também estiver em nmol/L.
      if (m.id === 'vitD' && /nmol/.test(un)) {
        v = r1(v / 2.5); unidade = 'ng/mL';
        if (/nmol/.test(faixa?.t || '') || (faixa && !/ng/.test(faixa.t || ''))) { min = min != null ? r1(min / 2.5) : null; max = max != null ? r1(max / 2.5) : null; }
      }
      achados.push({ marcador: m.id, valor: v, unidade: unidade || m.un, min, max, linha: linhas[linhaV] });
      usados.add(m.id);
    }
  }
  // Data da coleta: a que vem perto de "coleta"; senão a primeira data do laudo.
  let data = null;
  const iColeta = N.findIndex((l) => /colet|data do exame|realizado/.test(l) && DATA_RE.test(l));
  DATA_RE.lastIndex = 0;
  const pegaData = (l) => { DATA_RE.lastIndex = 0; const d = DATA_RE.exec(l); DATA_RE.lastIndex = 0; if (!d) return null; let a = Number(d[3]); if (a < 100) a += 2000; return `${a}-${String(d[2]).padStart(2, '0')}-${String(d[1]).padStart(2, '0')}`; };
  if (iColeta >= 0) data = pegaData(N[iColeta]);
  return { data, resultados: achados };
}

/** Texto curto para o nutri (copiar/colar) e para o resumo: só os focos, sem valores. */
export function focoTexto(foco) {
  if (!foco?.ids?.length) return '';
  return foco.ids.map((id) => FOCOS[id]?.nome).filter(Boolean).join(', ');
}
