// País onde a pessoa mora → cardápio com alimentos fáceis de achar lá.
// Muita coisa do dia a dia brasileiro (tapioca, requeijão, queijo minas, mandioquinha, feijão carioca,
// cuscuz de flocão, goiaba...) é difícil ou cara fora do Brasil. Com o país escolhido em 👤 → Meus dados:
// - "raros": saem do cardápio automático quando há outra opção que faça sentido (a pessoa ainda pode
//   escolher esses alimentos numa troca ou no "sempre usar": a escolha dela vale);
// - "comuns": aparecem mais vezes no rodízio, porque são fáceis e baratos lá;
// - "nomes": como o alimento costuma aparecer no mercado de lá (para a lista de compras e o cardápio).
// As listas são um ponto de partida: a pessoa pode desmarcar o que acha onde mora (state.paisAjuste.acho).

// Alimentos bem brasileiros, difíceis em quase todo lugar fora do Brasil.
const BR_TIPICOS = ['tapioca', 'cuscuz', 'requeijaoLight', 'minas', 'mandioquinha', 'farinhaMandioca', 'feijaoCarioca', 'goiaba', 'acai', 'chuchu', 'inhame'];

const NOMES_EN = {
  arroz: 'white rice', arrozInt: 'brown rice', batata: 'potatoes', batataDoce: 'sweet potato', macarrao: 'pasta', macarraoInt: 'whole wheat pasta',
  mandioca: 'cassava / yuca', paoFrances: 'bread roll', paoIntegral: 'whole wheat bread', paoForma: 'sandwich bread', aveia: 'rolled oats', granola: 'granola',
  feijaoCarioca: 'pinto beans', feijaoPreto: 'black beans', feijaoBranco: 'white beans / cannellini', lentilha: 'lentils', graoBico: 'chickpeas',
  frango: 'chicken breast', coxaFrango: 'chicken thighs', patinho: 'lean beef (top round)', carneMoida: 'lean ground beef', alcatra: 'sirloin steak', lombo: 'pork loin',
  tilapia: 'tilapia', merluza: 'hake / cod', salmao: 'salmon', sardinha: 'canned sardines', atum: 'canned tuna in water', camarao: 'shrimp',
  iogurte: 'plain non-fat yogurt', iogurteGrego: 'Greek yogurt', cottage: 'cottage cheese', ricota: 'ricotta', mucarela: 'mozzarella', minas: 'queso fresco',
  requeijaoLight: 'light cream cheese', leite: 'skim milk', pastaAmendoim: 'peanut butter', castanha: 'Brazil nuts', caju: 'cashews', amendoa: 'almonds',
  mamao: 'papaya', abacate: 'avocado', mexerica: 'tangerine / mandarin', mirtilo: 'blueberries', abobora: 'kabocha squash', mandioquinha: 'parsnip',
  wrap: 'tortilla wrap', quinoa: 'quinoa', tofu: 'tofu', edamame: 'edamame', polenta: 'polenta', chia: 'chia seeds', linhaca: 'flaxseed',
};
const NOMES_ES = {
  arroz: 'arroz blanco', arrozInt: 'arroz integral', batata: 'papa / patata', batataDoce: 'batata / camote', macarrao: 'fideos / pasta',
  mandioca: 'mandioca / yuca', paoFrances: 'pan francés / pan de sal', paoIntegral: 'pan integral', aveia: 'avena', feijaoCarioca: 'poroto / frijol pinto',
  feijaoPreto: 'poroto negro / frijol negro', lentilha: 'lentejas', graoBico: 'garbanzos', frango: 'pechuga de pollo', patinho: 'carne magra (nalga / bola de lomo)',
  carneMoida: 'carne picada magra', alcatra: 'cuadril / bife', tilapia: 'tilapia', merluza: 'merluza', salmao: 'salmón', iogurte: 'yogur natural descremado',
  iogurteGrego: 'yogur griego', cottage: 'queso cottage', ricota: 'ricota', mucarela: 'mozzarella', minas: 'queso fresco', requeijaoLight: 'queso crema light',
  pastaAmendoim: 'mantequilla de maní', castanha: 'nuez de Brasil', caju: 'castañas de cajú', mamao: 'papaya / mamón', abacate: 'palta / aguacate',
  mexerica: 'mandarina', abobora: 'zapallo / calabaza', wrap: 'tortilla de trigo', cuscuz: 'harina de maíz (arepa/polenta)',
};
const NOMES_PT = {
  paoFrances: 'carcaça / papo-seco', paoForma: 'pão de forma', mucarela: 'mozzarella', requeijaoLight: 'queijo-creme light', cottage: 'queijo cottage',
  minas: 'queijo fresco', ricota: 'requeijão (fresco)', abacate: 'abacate', mexerica: 'tangerina', mamao: 'papaia', carneMoida: 'carne picada',
  patinho: 'bife do vazio/pojadouro', alcatra: 'alcatra', iogurte: 'iogurte natural magro', pastaAmendoim: 'manteiga de amendoim', abobora: 'abóbora',
  merluza: 'pescada', tilapia: 'tilápia', feijaoCarioca: 'feijão catarino', castanha: 'castanha-do-brasil', batataDoce: 'batata-doce',
};
const NOMES_JA = {
  arroz: 'ご飯 (gohan)', tofu: '豆腐 (tofu)', edamame: '枝豆 (edamame)', batataDoce: 'さつまいも (satsumaimo)', salmao: '鮭 (sake)', sardinha: 'いわし (iwashi)',
  frango: '鶏むね肉 (torimune)', ovo: '卵 (tamago)', iogurte: 'ヨーグルト (iogurte)', aveia: 'オートミール (aveia)', mexerica: 'みかん (mikan)', abobora: 'かぼちゃ (kabocha)',
};

// Regiões com o mesmo jeito de mercado. raros/comuns são ids de js/foods.js.
const REGIOES = {
  europa: {
    raros: [...BR_TIPICOS, 'mandioca', 'tilapia', 'mamao', 'paoFrances'],
    comuns: ['aveia', 'iogurteGrego', 'batata', 'macarrao', 'salmao', 'merluza', 'sardinha', 'lentilha', 'graoBico', 'feijaoBranco', 'maca', 'pera', 'morango', 'mirtilo', 'uva', 'paoIntegral', 'ricota', 'quinoa', 'nozes'],
  },
  norteAmerica: {
    raros: [...BR_TIPICOS.filter((id) => id !== 'feijaoCarioca'), 'merluza', 'paoFrances'],
    comuns: ['aveia', 'iogurteGrego', 'cottage', 'batataDoce', 'mirtilo', 'pastaAmendoim', 'amendoa', 'wrap', 'salmao', 'quinoa', 'macarraoInt', 'paoIntegral', 'maca', 'morango', 'feijaoPreto', 'abacate'],
  },
  latam: {
    raros: ['tapioca', 'requeijaoLight', 'minas', 'mandioquinha', 'farinhaMandioca', 'feijaoCarioca', 'acai', 'chuchu', 'cuscuz'],
    comuns: ['batata', 'macarrao', 'lentilha', 'abobora', 'alcatra', 'patinho', 'frango', 'ovo', 'maca', 'pera', 'laranja', 'mexerica', 'abacate', 'quinoa'],
  },
  mexico: {
    raros: ['tapioca', 'requeijaoLight', 'minas', 'mandioquinha', 'farinhaMandioca', 'feijaoCarioca', 'acai', 'cuscuz', 'castanha'],
    comuns: ['feijaoPreto', 'wrap', 'abacate', 'milho', 'mamao', 'goiaba', 'manga', 'frango', 'ovo', 'arroz', 'abacaxi', 'melancia'],
  },
  asiaLeste: {
    raros: [...BR_TIPICOS, 'feijaoPreto', 'mandioca', 'mamao', 'polenta', 'cottage', 'ricota', 'castanha', 'paoFrances', 'tilapia', 'merluza', 'alcatra'],
    comuns: ['arroz', 'tofu', 'edamame', 'salmao', 'sardinha', 'ovo', 'batataDoce', 'repolho', 'iogurte', 'banana', 'mexerica', 'macarrao', 'abobora', 'frango'],
  },
  oceania: {
    raros: [...BR_TIPICOS, 'merluza', 'paoFrances'],
    comuns: ['aveia', 'iogurteGrego', 'batataDoce', 'abobora', 'salmao', 'kiwi', 'maca', 'mirtilo', 'quinoa', 'paoIntegral', 'cottage', 'abacate'],
  },
  outro: { raros: BR_TIPICOS, comuns: [] },
};

// País → região, nomes do mercado, tag do Open Food Facts (produtos vendidos lá) e ajustes do próprio país.
export const PAISES = [
  { id: 'BR', nome: 'Brasil', bandeira: '🇧🇷', off: 'brazil' },
  { id: 'PT', nome: 'Portugal', bandeira: '🇵🇹', regiao: 'europa', nomes: NOMES_PT, off: 'portugal',
    // Em Portugal tem muita loja e prateleira de produto brasileiro.
    acha: ['tapioca', 'farinhaMandioca', 'feijaoCarioca', 'paoFrances', 'chuchu', 'mamao', 'requeijaoLight'] },
  { id: 'US', nome: 'Estados Unidos', bandeira: '🇺🇸', regiao: 'norteAmerica', nomes: NOMES_EN, off: 'united-states' },
  { id: 'CA', nome: 'Canadá', bandeira: '🇨🇦', regiao: 'norteAmerica', nomes: NOMES_EN, off: 'canada' },
  { id: 'GB', nome: 'Reino Unido', bandeira: '🇬🇧', regiao: 'europa', nomes: NOMES_EN, off: 'united-kingdom', comuns: ['cottage', 'pastaAmendoim'] },
  { id: 'IE', nome: 'Irlanda', bandeira: '🇮🇪', regiao: 'europa', nomes: NOMES_EN, off: 'ireland', comuns: ['cottage'] },
  { id: 'ES', nome: 'Espanha', bandeira: '🇪🇸', regiao: 'europa', nomes: NOMES_ES, off: 'spain', comuns: ['azeite', 'graoBico'] },
  { id: 'IT', nome: 'Itália', bandeira: '🇮🇹', regiao: 'europa', off: 'italy', comuns: ['ricota', 'polenta', 'macarraoInt'] },
  { id: 'FR', nome: 'França', bandeira: '🇫🇷', regiao: 'europa', off: 'france' },
  { id: 'DE', nome: 'Alemanha', bandeira: '🇩🇪', regiao: 'europa', off: 'germany', comuns: ['cottage', 'iogurte'] },
  { id: 'NL', nome: 'Holanda', bandeira: '🇳🇱', regiao: 'europa', off: 'netherlands' },
  { id: 'BE', nome: 'Bélgica', bandeira: '🇧🇪', regiao: 'europa', off: 'belgium' },
  { id: 'CH', nome: 'Suíça', bandeira: '🇨🇭', regiao: 'europa', off: 'switzerland' },
  { id: 'AT', nome: 'Áustria', bandeira: '🇦🇹', regiao: 'europa', off: 'austria' },
  { id: 'SE', nome: 'Suécia', bandeira: '🇸🇪', regiao: 'europa', off: 'sweden' },
  { id: 'NO', nome: 'Noruega', bandeira: '🇳🇴', regiao: 'europa', off: 'norway' },
  { id: 'DK', nome: 'Dinamarca', bandeira: '🇩🇰', regiao: 'europa', off: 'denmark' },
  { id: 'PL', nome: 'Polônia', bandeira: '🇵🇱', regiao: 'europa', off: 'poland' },
  { id: 'AR', nome: 'Argentina', bandeira: '🇦🇷', regiao: 'latam', nomes: NOMES_ES, off: 'argentina' },
  { id: 'UY', nome: 'Uruguai', bandeira: '🇺🇾', regiao: 'latam', nomes: NOMES_ES, off: 'uruguay' },
  { id: 'PY', nome: 'Paraguai', bandeira: '🇵🇾', regiao: 'latam', nomes: NOMES_ES, off: 'paraguay', acha: ['tapioca', 'chuchu', 'feijaoCarioca'], comuns: ['mandioca'] },
  { id: 'CL', nome: 'Chile', bandeira: '🇨🇱', regiao: 'latam', nomes: NOMES_ES, off: 'chile', comuns: ['salmao', 'merluza'] },
  { id: 'BO', nome: 'Bolívia', bandeira: '🇧🇴', regiao: 'latam', nomes: NOMES_ES, off: 'bolivia', comuns: ['mandioca', 'quinoa'] },
  { id: 'PE', nome: 'Peru', bandeira: '🇵🇪', regiao: 'latam', nomes: NOMES_ES, off: 'peru', comuns: ['quinoa', 'batataDoce', 'mandioca'] },
  { id: 'CO', nome: 'Colômbia', bandeira: '🇨🇴', regiao: 'latam', nomes: NOMES_ES, off: 'colombia', acha: ['goiaba'], comuns: ['mandioca', 'mamao', 'goiaba'] },
  { id: 'MX', nome: 'México', bandeira: '🇲🇽', regiao: 'mexico', nomes: NOMES_ES, off: 'mexico' },
  { id: 'JP', nome: 'Japão', bandeira: '🇯🇵', regiao: 'asiaLeste', nomes: NOMES_JA, off: 'japan' },
  { id: 'KR', nome: 'Coreia do Sul', bandeira: '🇰🇷', regiao: 'asiaLeste', off: 'south-korea' },
  { id: 'CN', nome: 'China', bandeira: '🇨🇳', regiao: 'asiaLeste', off: 'china' },
  { id: 'AU', nome: 'Austrália', bandeira: '🇦🇺', regiao: 'oceania', nomes: NOMES_EN, off: 'australia' },
  { id: 'NZ', nome: 'Nova Zelândia', bandeira: '🇳🇿', regiao: 'oceania', nomes: NOMES_EN, off: 'new-zealand' },
  { id: 'XX', nome: 'Outro país', bandeira: '🌍', regiao: 'outro' },
];
export const PAIS_BY_ID = Object.fromEntries(PAISES.map((p) => [p.id, p]));

/**
 * O que muda no cardápio para quem mora em `id`.
 * ajuste = { acho: [ids que a pessoa acha onde mora] }.
 * Retorna null no Brasil (ou sem país): nada muda.
 */
export function cardapioDoPais(id, ajuste = {}) {
  const p = PAIS_BY_ID[id];
  if (!p || p.id === 'BR') return null;
  const r = REGIOES[p.regiao] || REGIOES.outro;
  const acho = new Set([...(p.acha || []), ...(ajuste.acho || [])]);
  const raros = [...new Set(r.raros)].filter((x) => !acho.has(x));
  const rset = new Set(raros);
  const comuns = [...new Set([...r.comuns, ...(p.comuns || [])])].filter((x) => !rset.has(x));
  return { id: p.id, nome: p.nome, bandeira: p.bandeira, raros, comuns, nomes: p.nomes || {}, off: p.off || '' };
}

/** Todos os alimentos que, por padrão, contam como difíceis naquele país (para a lista "acho aqui"). */
export function rarosPadrao(id) {
  const p = PAIS_BY_ID[id];
  if (!p || p.id === 'BR') return [];
  const r = REGIOES[p.regiao] || REGIOES.outro;
  const acha = new Set(p.acha || []);
  return [...new Set(r.raros)].filter((x) => !acha.has(x));
}

/**
 * Refeição com os alimentos do país: tira os raros das opções (se sobrar outra) e repete os comuns
 * no rodízio para aparecerem mais. Combinações (café e lanches) com algo raro saem se sobrar pelo menos 2;
 * o complemento raro (requeijão, por exemplo) sai e a combinação continua.
 */
export function refeicaoDoPais(meal, pais) {
  if (!pais) return meal;
  const raro = new Set(pais.raros), comum = new Set(pais.comuns);
  const slots = meal.slots.map((s) => {
    let op = s.opcoes.filter((id) => !raro.has(id));
    if (!op.length) return s;
    const c = op.filter((id) => comum.has(id));
    if (c.length && c.length < op.length) op = [...op, ...c];
    return op.length === s.opcoes.length && op.every((id, i) => id === s.opcoes[i]) ? s : { ...s, opcoes: op };
  });
  let combos = meal.combos;
  if (combos?.length) {
    const ids = (c) => Object.entries(c).filter(([k]) => !k.startsWith('_') && k !== 'comp').map(([, v]) => v);
    combos = combos.map((c) => (c.comp && raro.has(c.comp) ? Object.fromEntries(Object.entries(c).filter(([k]) => k !== 'comp')) : c));
    const ok = combos.filter((c) => !ids(c).some((id) => raro.has(id)));
    if (ok.length >= 2) combos = ok;
  }
  return { ...meal, slots, combos };
}

/** Nome do alimento no mercado do país (ou '' se for igual / não souber). */
export function nomeNoPais(pais, foodId) {
  return pais?.nomes?.[foodId] || '';
}

/** prefs do cardápio com o país de quem usa (state.profile.pais + state.paisAjuste). */
export function prefsComPais(state, prefs = state.prefs || {}) {
  const pais = cardapioDoPais(state.profile?.pais, state.paisAjuste || {});
  return pais ? { ...prefs, pais } : prefs;
}

/** Uma linha para a IA conectada (ver_situacao). */
export function paisTexto(state) {
  const pais = cardapioDoPais(state.profile?.pais, state.paisAjuste || {});
  if (!pais) return '';
  return `Mora em: ${pais.nome}. O cardápio automático evita o que é difícil de achar lá e usa mais o que é comum no mercado de lá; ao sugerir trocas e receitas, prefira ingredientes fáceis no país dela.`;
}
