// Medidas caseiras (colher, concha, fatia, unidade, copo…) para qualquer alimento.
// Valores médios de referência de medidas caseiras usadas no Brasil (pesos em gramas;
// bebidas em ml, contando 1 ml ≈ 1 g). A primeira regra que casar com o nome vale.
import { norm } from './lookup.js';

const CS = ['colher de sopa', 15];
const CSC = ['colher de sopa cheia', 25];
const CC = ['colher de chá', 5];
const COPO = ['copo (200 ml)', 200];
const XIC = ['xícara (240 ml)', 240];
const LATA = ['lata (350 ml)', 350];

// [expressão, medidas, é líquido?]
const RULES = [
  // Bebidas e líquidos
  [/^acai\b(?!.*\bxarope\b)/, [['tigela média (300 g)', 300], ['tigela pequena (200 g)', 200], CS]],
  [/\b(agua de coco)\b/, [COPO, ['caixinha (330 ml)', 330]], true],
  [/\b(refrigerante|guarana|cola|sprit|soda|tonica|energetico|isotonico)\b/, [LATA, COPO, ['garrafa (600 ml)', 600]], true],
  [/\bcerveja\b|\bchope\b/, [LATA, ['long neck (355 ml)', 355], ['copo de chope (300 ml)', 300]], true],
  [/\bvinho\b|\bespumante\b|\bsangria\b/, [['taça (150 ml)', 150]], true],
  [/\b(aguardente|cachaca|vodka|whisky|uisque|conhaque|licor|rum|tequila|gim|gin)\b/, [['dose (50 ml)', 50]], true],
  [/\b(caipirinha|caipiroska|batida|drink|coquetel)\b/, [COPO], true],
  [/^cafe\b(?!.*\b(po|grao|soluvel|instantaneo)\b)|\bexpresso\b|\bcappuccino\b|\bcapuccino\b/, [['xícara de café (50 ml)', 50], ['xícara de chá (200 ml)', 200]], true],
  [/^cha\b(?!.*\b(folha|po|seco)\b)|^mate\b|\bchimarrao\b|\bterere\b/, [['xícara (200 ml)', 200], ['copo (300 ml)', 300]], true],
  [/^(suco|refresco|nectar|limonada|vitamina|smoothie|milk ?shake|batido|caldo de cana|garapa|kefir|yakult|leite fermentado)\b/, [COPO, ['copo grande (300 ml)', 300]], true],
  [/^leite de coco\b/, [CS, ['vidro (200 ml)', 200]]],
  [/^(doce de leite|leite condensado)\b/, [CS, CC]],
  [/^(leite|bebida lactea|achocolatado|chocomilk|toddynho|bebida de soja|bebida vegetal|leite de soja|leite de amendoa)\b(?!.*\b(po|condensado|doce|coco ralado)\b)(?!.*\bem po\b)/, [COPO, XIC, ['xícara de café (50 ml)', 50]], true],
  [/^agua\b(?!.*\b(sal|doce)\b)/, [COPO, ['garrafa (500 ml)', 500]], true],
  [/^(sopa|caldo|canja|creme de (abobora|legumes|mandioquinha|cebola|ervilha|milho))\b/, [['concha média (150 ml)', 150], ['prato fundo (300 ml)', 300]], true],

  // Gorduras, açúcares, molhos e temperos
  [/\b(azeite|oleo)\b/, [['colher de sopa (8 ml)', 8], ['colher de chá (3 ml)', 3], ['fio (2 ml)', 2]]],
  [/\b(manteiga|margarina|creme vegetal|banha)\b(?!.*garrafa)/, [CC, ['ponta de faca', 4], ['colher de sopa', 15]]],
  [/\b(maionese|ketchup|catchup|mostarda(?! \(verdura\))|molho ingles|shoyu|molho de soja|barbecue)\b/, [CS, CC]],
  [/\b(requeijao|cream cheese|creme de ricota|patê|pate)\b/, [CS, ['ponta de faca', 10]]],
  [/\b(creme de leite|nata|chantilly)\b/, [CS, ['caixinha (200 g)', 200]]],
  [/\bleite condensado\b|\bdoce de leite\b|\bgeleia\b|\bnutella\b|\bcreme de avela\b|\bpasta de amendoim\b|\bmanteiga de amendoim\b/, [CS, CC]],
  [/^(acucar|adocante)\b/, [CC, ['colher de sopa', 12], ['sachê', 5]]],
  [/^(mel|melado)\b/, [['colher de sopa', 20], CC]],
  [/\b(sal|tempero|caldo em (po|tablete)|oregano|canela|pimenta do reino|colorau)\b/, [['colher de chá', 3], ['pitada', 0.5]]],
  [/\b(molho de tomate|extrato de tomate|molho)\b/, [CS, ['concha pequena (80 g)', 80]]],

  // Cereais, pães e massas
  [/\barroz\b(?!.*\b(cru|farinha|creme|biscoito|bolo|doce|amido|mingau|leite)\b)/, [CSC, ['escumadeira cheia', 90], ['colher de servir', 45]]],
  [/\b(macarrao|espaguete|talharim|penne|parafuso|nhoque|massa)\b(?!.*\b(cru|instantaneo)\b)/, [['pegador', 110], ['escumadeira cheia', 110], ['prato raso', 220]]],
  [/\bmacarrao instantaneo\b/, [['pacote (85 g)', 85]]],
  [/\b(lasanha|panqueca|escondidinho|torta salgada|quiche|empadao|souffle|sufle|polenta|pirao|risoto|strogonoff|estrogonofe|fricasse|feijoada|baiao|moqueca|bobo|vatapa|caruru|acaraje|virado|galinhada|carreteiro|tropeiro|cuxa|caponata)\b/, [['colher de servir', 70], ['porção média (pedaço/prato)', 200], ['concha média', 150]]],
  [/\bpao frances\b|\bpao de sal\b|\bpaozinho\b|\bpao careca\b/, [['unidade (50 g)', 50], ['metade', 25]]],
  [/\bpao de queijo\b/, [['unidade média', 30], ['unidade grande', 60], ['unidade de festa', 12]]],
  [/\bpao de forma\b|\bpao integral\b|\bpao light\b|\bpao (de )?centeio\b|\bpao sirio\b|\bpao folha\b|\bpao (de )?leite\b/, [['fatia', 25], ['2 fatias', 50]]],
  [/\bpao de hamburguer\b|\bpao de hot dog\b|\bpao doce\b|\bpao (de )?batata\b|\bbisnaguinha\b|\bcroissant\b|\bsonho\b|\bbroa\b/, [['unidade', 50]]],
  [/\bpao\b/, [['unidade (50 g)', 50], ['fatia', 30]]],
  [/\btorrada\b/, [['unidade', 8]]],
  [/\b(biscoito|bolacha|cookie|sequilho|rosquinha|wafer|cream cracker|agua e sal|maria|maisena)\b/, [['unidade', 7], ['pacotinho (6 unidades)', 40]]],
  [/\b(bolo|cuca|torta doce|tortas doces|rocambole|panetone|chocotone)\b/, [['fatia média', 60], ['fatia grande', 100]]],
  [/\btapioca\b(?!.*\bfarinha\b)/, [['unidade média (com 3 col. de goma)', 50], CS]],
  [/\bcuscuz\b/, [['fatia média', 80], ['xícara', 120], CS]],
  [/\b(aveia|granola|farelo|flocos|cereal matinal|cereais|chia|linhaca|gergelim|quinoa em flocos|semente)\b/, [CS, ['colher de sopa cheia', 20], ['xícara', 40]]],
  [/\b(farinha|farofa|fuba|amido|polvilho|goma|maisena|creme de arroz|cremogema|mucilon|neston|vitaflocos|arrozina)\b/, [CS, ['colher de sopa cheia', 20], ['xícara', 120]]],
  [/\bpipoca\b/, [['xícara', 10], ['saco de cinema (médio)', 80]]],
  [/\bmilho\b(?!.*\b(farinha|fuba|flocos|amido|pipoca|bolo|mingau)\b)/, [CS, ['espiga', 100]]],

  // Feijões e leguminosas
  [/\b(feijao|lentilha|grao de bico|ervilha|soja em grao)\b(?!.*\b(cru|farinha|vagem)\b)/, [['concha média', 140], ['concha pequena', 80], CS]],
  [/\bproteina de soja\b|\bpts\b/, [CS, ['xícara (hidratada)', 100]]],

  // Salgados, lanches e doces prontos
  [/\b(pizza)\b/, [['fatia média', 110], ['fatia grande', 150], ['broto (inteira)', 300]]],
  [/\b(coxinha|esfirra|esfiha|pastel|empada|empadinha|enroladinho|risole|bolinha de queijo|croquete|joelho|folhado|kibe frito|enrolado)\b/, [['unidade média', 80], ['unidade de festa', 25]]],
  [/\bbatata\b.*\bfrita\b|\bbatata (palito|palha)\b|\bchips\b|\bsalgadinho\b/, [['porção pequena', 80], ['porção média', 130], ['pacote pequeno', 30]]],
  [/\b(brigadeiro|beijinho|cajuzinho|bombom|trufa|olho de sogra|docinho|pe de moleque|pacoca)\b/, [['unidade', 20]]],
  [/\bovo de pascoa\b|\b(chocolate)\b(?!.*\b(po|leite|bebida|achocolatado)\b)/, [['quadradinho', 5], ['barra pequena (25 g)', 25], ['barra (90 g)', 90]]],
  [/\b(sorvete|gelato|acai na tigela|picole|frozen)\b/, [['bola', 60], ['picolé', 60], ['pote pequeno (200 ml)', 120]]],
  [/\b(pudim|mousse|gelatina|manjar|flan|pave|sagu|arroz doce|canjica|curau|mingau|doce)\b/, [['porção (fatia/taça)', 100], CS]],
  [/\b(barra de cereal|barrinha)\b/, [['unidade', 25]]],

  // Ovos, carnes, peixes e frios
  [/\bclara\b/, [['unidade', 33]]],
  [/\bgema\b/, [['unidade', 17]]],
  [/\bomelete\b|\bomelet\b/, [['unidade (2 ovos)', 120]]],
  [/\bovo de codorna\b/, [['unidade', 10]]],
  [/\bovo\b(?!.*\bpascoa\b)/, [['unidade', 50], ['2 unidades', 100]]],
  [/\b(presunto|apresuntado|mortadela|salame|salaminho|peito de peru|blanquet|copa|lombo canadense|rosbife)\b/, [['fatia', 15], ['3 fatias', 45]]],
  [/\bsalsicha\b/, [['unidade', 50]]],
  [/\b(linguica|calabresa|paio|chourico)\b/, [['gomo/unidade', 60], ['rodela', 10]]],
  [/\bhamburguer\b(?!.*pao)/, [['unidade (carne)', 90], ['unidade pequena (56 g)', 56]]],
  [/\b(cheeseburger|x ?burguer|x ?salada|x ?tudo|sanduiche|misto|bauru|hot dog|cachorro quente|wrap|beirute)\b/, [['unidade', 180], ['unidade grande', 280]]],
  [/\bnugget\b|\bempanado\b(?=.*\bfrango\b)/, [['unidade', 20], ['6 unidades', 120]]],
  [/\bcoxinha da asa\b|\basa\b/, [['unidade', 40]]],
  [/\bcoxa\b|\bsobrecoxa\b/, [['unidade', 100]]],
  [/\b(almondega|kibe|quibe)\b(?!.*\bcru\b)/, [['unidade', 30], ['unidade grande', 80]]],
  [/\bcarne moida\b|\bpicadinho\b|\bdesfiad[oa]\b|\bfrango em pedacos\b|\bcarne seca\b|\bcharque\b|\bcarne de sol\b/, [CSC, ['colher de servir', 50], ['porção média', 100]]],
  [/\b(file|bife|peito|frango|galinha|carne|patinho|alcatra|picanha|maminha|fraldinha|cupim|costela|contrafile|contra file|lagarto|musculo|acem|coxao|filé|lombo|pernil|bisteca|chuleta|cordeiro|cabrito|carneiro|pato|peru|figado|coracao|moela|bacalhau|peixe|tilapia|salmao|atum|sardinha|merluza|pescada|cacao|robalo|truta|pintado|tambaqui|tucunare|camarao|lula|polvo|marisco|siri|caranguejo|lagosta|mexilhao|ostra|sururu)\b/, [['filé/bife/pedaço médio', 100], ['pedaço pequeno', 60], ['porção grande', 150]]],

  // Leite e derivados (sólidos)
  [/\biogurte\b/, [['pote (170 g)', 170], ['pote pequeno (100 g)', 100], CS]],
  [/\bqueijo (ralado|parmesao ralado)\b|\bparmesao\b/, [CS, CC]],
  [/\b(queijo|mucarela|mussarela|minas|prato|coalho|ricota|provolone|cottage|brie|gorgonzola|cheddar)\b/, [['fatia média', 30], ['fatia fina', 15], CS]],
  [/\bleite em po\b|\bleite po\b|\bwhey\b|\balbumina\b|\bproteina\b/, [CS, ['scoop', 30]]],

  // Frutas
  [/\bbanana\b(?!.*\b(doce|chips|passa|farinha|bolo|torta)\b)/, [['unidade média', 70], ['unidade grande', 100]]],
  [/\b(maca|pera|pessego|nectarina|marmelo)\b(?!.*\b(doce|calda|suco|seca|desidratada)\b)/, [['unidade média', 130]]],
  [/\b(laranja|tangerina|mexerica|bergamota|ponkan|poncã)\b(?!.*\b(suco|doce)\b)/, [['unidade média', 150]]],
  [/\b(mamao|papaia|papaya)\b/, [['fatia média', 150], ['metade de papaia', 150]]],
  [/\bmanga\b/, [['unidade média', 200], ['fatia', 80]]],
  [/\b(melancia|melao)\b/, [['fatia média', 200], ['fatia pequena', 100]]],
  [/\babacaxi\b/, [['fatia média', 75], ['rodela grossa', 120]]],
  [/\buva\b(?!.*\b(passa|suco)\b)/, [['10 uvas', 80], ['cacho pequeno', 170]]],
  [/\bmorango\b/, [['unidade', 12], ['xícara', 150]]],
  [/\b(kiwi|caqui|goiaba|ameixa|figo|carambola|jambo|sapoti|pinha|fruta do conde|atemoia|maracuja|roma)\b(?!.*\b(seca|passa|calda|doce|suco)\b)/, [['unidade média', 100]]],
  [/\babacate\b|\bavocado\b/, [CS, ['metade (avocado)', 70]]],
  [/\bcoco\b(?!.*agua)/, [CS, ['pedaço', 30]]],
  [/\b(passa|ameixa seca|damasco|tamara|fruta seca|desidratad)\b/, [CS, ['unidade', 8]]],
  [/\b(fruta|cereja|amora|framboesa|mirtilo|blueberry|acerola|pitanga|jabuticaba|lichia|graviola|caju|cupuacu|siriguela|umbu|caja|jaca)\b/, [['xícara', 140], ['unidade', 10]]],

  // Castanhas e sementes
  [/\b(castanha|amendoim|amendoa|noz|nozes|avela|pistache|macadamia|pecan|baru|mix de)\b/, [['punhado (30 g)', 30], CS, ['unidade', 4]]],

  // Legumes, tubérculos e verduras
  [/\bbatata\b(?!.*\b(doce|frita|palha|chips)\b)|\bmandioquinha\b|\bbaroa\b|\binhame\b|\bcara\b/, [['unidade média', 140], CSC, ['colher de servir', 60]]],
  [/\bbatata doce\b/, [['unidade média', 150], ['fatia', 40]]],
  [/\bpure\b/, [['colher de servir', 60], CS]],
  [/\b(mandioca|aipim|macaxeira)\b(?!.*\b(farinha|frita|polvilho|goma)\b)/, [['pedaço médio', 50], CSC]],
  [/\b(alface|rucula|agriao|acelga|almeirao|chicoria|escarola|radite|folha)\b/, [['folha', 10], ['prato de sobremesa', 50]]],
  [/\btomate\b(?!.*\b(molho|extrato|seco|suco)\b)/, [['unidade média', 100], ['fatia', 15]]],
  [/\b(cebola|pimentao|pepino|cenoura|beterraba|abobrinha|berinjela|chuchu|jilo|quiabo|maxixe|nabo|rabanete)\b/, [CS, ['unidade média', 100], ['xícara picada', 100]]],
  [/\b(brocolis|couve flor|couve|repolho|espinafre|vagem|abobora|jerimum|legumes|seleta|salada|palmito|cogumelo|champignon|aspargo|mostarda \(verdura\)|bertalha|taioba|ora pro nobis|broto)\b/, [CS, ['colher de servir', 40], ['prato de sobremesa', 80]]],
];

// Jeitos de preparo no nome não mudam a medida ("ovo com manteiga/óleo" continua sendo ovo).
const PREPARO = /\b(com manteiga ?(e |ou )?oleo|com manteiga|com oleo|ao alho e oleo|molho (vermelho|branco)|ao vinagrete|empanad[oa]|a milanesa|grelhad[oa] brasa churrasco|ensopad[oa])\b/g;

// Bebidas pela categoria (quando o nome não diz).
const LIQ_CAT = new Set(['bebida']);

/**
 * Medidas de um alimento: sempre gramas; ml quando é bebida; e medidas caseiras.
 * Devolve [{ id, nome, g }] em que g é o peso de 1 medida.
 */
export function medidasDe(food) {
  const n = norm(food.nome).replace(/[-,()/]/g, ' ').replace(PREPARO, ' ').replace(/\s+/g, ' ').trim();
  let regra = null;
  for (const r of RULES) if (r[0].test(n)) { regra = r; break; }
  const liquido = !!(regra?.[2]) || !!food.liquido || LIQ_CAT.has(food.cat) || /\(ml\)/.test(food.unidade?.nome || '');
  const out = [{ id: 'g', nome: 'gramas', g: 1 }];
  if (liquido) out.push({ id: 'ml', nome: 'ml', g: 1 });
  const add = (nome, g) => {
    if (!(g > 0)) return;
    const clean = nome.replace(' (ml)', '');
    if (out.some((m) => m.nome === clean)) return;
    out.push({ id: 'm' + out.length, nome: clean, g });
  };
  // Receita: a porção da ficha.
  if (food.receita) { add('porção da receita', food.unidade?.g || 100); return out; }
  // A medida que o alimento já tinha (tabela do app, embalagem do produto) vem primeiro.
  if (food.unidade?.g > 0 && (food.rotulo || !(food.unidade.nome === 'porção' && food.unidade.g === 100))) add(food.unidade.nome, food.unidade.g);
  // Medidas que a pessoa cadastrou no alimento.
  for (const m of food.medidas || []) add(m.nome, m.g);
  // Alimento cadastrado pelo rótulo usa só as medidas dele; os outros ganham as medidas caseiras.
  if (!food.rotulo) for (const [nome, g] of regra?.[1] || []) add(nome, g);
  if (food.porcaoEmbalagem > 0) add(`porção da embalagem (${Math.round(food.porcaoEmbalagem)} g)`, food.porcaoEmbalagem);
  return out;
}

export function ehLiquido(food) {
  return medidasDe(food).some((m) => m.id === 'ml');
}

/** É medida caseira (colher, unidade, copo…), e não gramas ou ml? */
export const ehCaseira = (m) => /^m\d/.test(m?.id || '');

/** Medida mais natural para começar (a caseira, se houver). */
export function medidaPadrao(food) {
  const ms = medidasDe(food);
  return ms.find(ehCaseira) || ms.find((m) => m.id === 'ml') || ms[0];
}

const pluralW = (w) => (/ão$/.test(w) ? w.slice(0, -2) + 'ões' : /[aeiouéêó]$/.test(w) ? w + 's' : /[rz]$/.test(w) ? w + 'es' : /m$/.test(w) ? w.slice(0, -1) + 'ns' : /l$/.test(w) ? w.slice(0, -1) + 'is' : w);
const ADJ = /^(média|médio|grande|pequena|pequeno|cheia|cheio|fina|fino|grossa|grosso|rasa|raso)$/;
// "unidade média" → "unidades médias"; "colher de sopa cheia" → "colheres de sopa cheias".
const plural1 = (s) => {
  let parenteses = false;
  return s.split(' ').map((w, i) => {
    if (w.startsWith('(')) parenteses = true;
    if (parenteses) return w;
    return i === 0 || ADJ.test(w) ? pluralW(w) : w;
  }).join(' ');
};

/** "2 colheres de sopa (50 g)" / "250 ml" / "120 g". */
export function rotuloMedida(qtd, medida) {
  const q = Math.round(qtd * 100) / 100;
  const qs = String(q).replace('.', ',');
  if (medida.id === 'g') return `${qs} g`;
  if (medida.id === 'ml') return `${qs} ml`;
  const g = Math.round(q * medida.g);
  const unit = /\(\d+ ml\)/.test(medida.nome) || /\bml\b/.test(medida.nome) ? 'ml' : 'g';
  const base = medida.nome.replace(/\s*\(\d+ (ml|g)\)/, '');
  const nome = q > 1 && !/^\d/.test(base) ? plural1(base) : base;
  return `${qs} ${nome} (${g} ${unit})`;
}

/**
 * Monta um alimento a partir do rótulo, como no MyFitnessPal: a porção (ex.: 30 g, "1 fatia"),
 * se os valores são por porção ou por 100 g, e medidas extras. Guarda tudo por 100 g.
 * dados: { nome, marca, grupo, porcaoG, porcaoUnid ('g'|'ml'), porcaoNome, base ('porcao'|'100'),
 *          kcal, p, c, f, fib, medidas: [{ nome, g }] }
 */
export function alimentoDoRotulo(d) {
  const porcaoG = Number(d.porcaoG) > 0 ? Number(d.porcaoG) : 100;
  const fator = d.base === '100' ? 1 : 100 / porcaoG;
  const v = (x) => Math.round((Number(x) || 0) * fator * 10) / 10;
  let nomePorcao = String(d.porcaoNome || '').trim().replace(/^1\s+/, '') || 'porção';
  // "2 biscoitos" vira "porção (2 biscoitos)", para dar "1,5 porção (2 biscoitos)" na hora de registrar.
  if (/^\d/.test(nomePorcao)) nomePorcao = `porção (${nomePorcao})`;
  const food = {
    nome: String(d.nome || '').trim(),
    grupo: d.grupo || 'outros',
    kcal: Math.round((Number(d.kcal) || 0) * fator),
    p: v(d.p), c: v(d.c), f: v(d.f),
    unidade: { nome: nomePorcao, g: porcaoG },
    rotulo: true,
  };
  if (d.fib !== '' && d.fib != null && !Number.isNaN(Number(d.fib))) food.fib = v(d.fib);
  if (String(d.marca || '').trim()) food.marca = String(d.marca).trim();
  if (d.porcaoUnid === 'ml') food.liquido = true;
  const extras = (d.medidas || []).filter((m) => String(m.nome || '').trim() && Number(m.g) > 0)
    .map((m) => ({ nome: String(m.nome).trim().replace(/^1\s+/, ''), g: Number(m.g) }));
  if (extras.length) food.medidas = extras;
  return food;
}

/** Valores por 100 g passam do possível? (ex.: porção errada) */
export function rotuloEstranho(food) {
  return food.kcal > 950 || food.p > 100 || food.c > 100 || food.f > 100;
}
