// Preparo da semana: transforma as refeições dos próximos dias num plano de cozinha
// (o que cozinhar, quanto, em que ordem, quanto tempo leva e o que vai para a geladeira ou o freezer).
import { RAW } from './shopping.js';

// Como cada alimento é preparado em lote. min = minutos no fogo/forno; ativo = minutos com a mão na massa.
// fresco = melhor fazer na hora (aparece como dica, não entra no lote).
const TAREFAS = {
  arroz: { acao: 'Cozinhar', onde: 'fogão', min: 25, ativo: 5, ordem: 2, dica: 'Faça bastante de uma vez (o tempo é o mesmo), tire um pouco antes do ponto e espalhe numa travessa até parar o vapor antes de porcionar.' },
  arrozInt: { acao: 'Cozinhar', onde: 'fogão', min: 40, ativo: 5, ordem: 2, dica: 'Faça bastante de uma vez, tire um pouco antes do ponto e espalhe numa travessa até parar o vapor antes de porcionar.' },
  quinoa: { acao: 'Cozinhar', onde: 'fogão', min: 20, ativo: 5, ordem: 2, dica: 'Lave esfregando em água corrente para tirar o amargor. Cozinhe com 2 partes de água.' },
  feijaoCarioca: { acao: 'Cozinhar na pressão', onde: 'pressão', min: 40, ativo: 10, ordem: 1, vespera: 'Deixe o feijão de molho na noite anterior (troque a água antes de cozinhar).', dica: 'Congele com o caldo, em potes cheios até 90%. Para engrossar, bata uma concha e devolva à panela.' },
  feijaoPreto: { acao: 'Cozinhar na pressão', onde: 'pressão', min: 45, ativo: 10, ordem: 1, vespera: 'Deixe o feijão de molho na noite anterior (troque a água antes de cozinhar).', dica: 'Congele com o caldo, em potes cheios até 90%. Para engrossar, bata uma concha e devolva à panela.' },
  feijaoBranco: { acao: 'Cozinhar na pressão', onde: 'pressão', min: 40, ativo: 10, ordem: 1, vespera: 'Deixe o feijão de molho na noite anterior (troque a água antes de cozinhar).', dica: 'Congele com o caldo, em potes cheios até 90%.' },
  graoBico: { acao: 'Cozinhar na pressão', onde: 'pressão', min: 35, ativo: 10, ordem: 1, vespera: 'Deixe o grão-de-bico de molho na noite anterior.', dica: 'Cozinhe só com sal e louro: serve para salada e para ensopado. Guarde a água do cozimento para homus ou sopa.' },
  lentilha: { acao: 'Cozinhar', onde: 'fogão', min: 25, ativo: 5, ordem: 2, dica: 'Não precisa de molho: 3 partes de água, 20 a 25 minutos.' },
  batata: { acao: 'Cozinhar', onde: 'fogão', min: 25, ativo: 10, ordem: 3, dica: 'Na geladeira, em pedaços, 3 a 4 dias. Para o freezer, faça purê: em pedaços ela fica aguada.' },
  batataDoce: { acao: 'Assar ou cozinhar', onde: 'forno', min: 35, ativo: 10, ordem: 3, dica: 'Cozinhe al dente: congela bem em pedaços e termina no forno ou na frigideira.' },
  mandioca: { acao: 'Cozinhar na pressão', onde: 'pressão', min: 25, ativo: 10, ordem: 3, dica: 'Cozinhe al dente: congela bem em pedaços e vai direto para a panela, o forno ou a frigideira.' },
  mandioquinha: { acao: 'Cozinhar', onde: 'fogão', min: 20, ativo: 10, ordem: 3, dica: 'Cozinhe al dente. Para o freezer, prefira em purê.' },
  abobora: { acao: 'Assar', onde: 'forno', min: 30, ativo: 10, ordem: 3, dica: 'Casca dura? 2 a 3 minutos em água quente ou no micro-ondas amolecem e a faca não escorrega.' },
  inhame: { acao: 'Cozinhar', onde: 'fogão', min: 25, ativo: 10, ordem: 3, dica: 'Cozinhe al dente: congela bem em pedaços.' },
  frango: { acao: 'Temperar e assar', onde: 'forno', min: 35, ativo: 15, ordem: 4, vespera: 'Frango ou porco mais suculento: na véspera, deixe a carne em salmoura na geladeira (1 colher de sopa de sal grosso dissolvida em 1 litro de água, de 6 a 12 horas, nunca mais de 24). Escorra, seque e tempere com menos sal.', dica: 'Filés da mesma espessura assam por igual. Congele em porções embrulhadas em filme.' },
  coxaFrango: { acao: 'Temperar e assar', onde: 'forno', min: 45, ativo: 10, ordem: 4, vespera: 'Frango ou porco mais suculento: na véspera, deixe a carne em salmoura na geladeira (1 colher de sopa de sal grosso dissolvida em 1 litro de água, de 6 a 12 horas, nunca mais de 24). Escorra, seque e tempere com menos sal.', dica: 'Asse numa grade para a pele ficar crocante.' },
  patinho: { acao: 'Grelhar ou fazer de panela', onde: 'fogão', min: 30, ativo: 20, ordem: 4, vespera: 'Carne vermelha mais macia: na véspera, salgue a peça por fora (cerca de 15 g de sal por quilo), embrulhe em filme e deixe na geladeira. Não precisa lavar depois.', dica: 'Doure em levas e faça de panela com pouco líquido: rende várias refeições e congela muito bem.' },
  alcatra: { acao: 'Grelhar em bifes', onde: 'fogão', min: 20, ativo: 20, ordem: 4, vespera: 'Carne vermelha mais macia: na véspera, salgue a peça por fora (cerca de 15 g de sal por quilo), embrulhe em filme e deixe na geladeira. Não precisa lavar depois.', dica: 'Frigideira bem quente e vazia antes do óleo. Não amontoe: faça em levas e vire uma vez só.' },
  lombo: { acao: 'Temperar e assar', onde: 'forno', min: 50, ativo: 10, ordem: 4, vespera: 'Frango ou porco mais suculento: na véspera, deixe a carne em salmoura na geladeira (1 colher de sopa de sal grosso dissolvida em 1 litro de água, de 6 a 12 horas, nunca mais de 24). Escorra, seque e tempere com menos sal.', dica: 'Comece no forno bem quente para dourar e depois baixe para 180 °C, sem abrir a porta.' },
  carneMoida: { acao: 'Refogar', onde: 'fogão', min: 20, ativo: 15, ordem: 4, dica: 'Faça uma base neutra (cebola, alho, tomate) e varie o tempero ao montar. Congela muito bem com o molho.' },
  tilapia: { fresco: 'Peixe fica melhor feito na hora: seque bem os filés crus, tempere de leve e congele um a um, embrulhados em filme (até 3 meses). Passe para a geladeira na noite anterior e asse ou grelhe em 15 minutos. Peixe já assado dura só 2 dias na geladeira.' },
  merluza: { fresco: 'Peixe fica melhor feito na hora: seque bem os filés crus, tempere de leve e congele um a um, embrulhados em filme (até 3 meses). Passe para a geladeira na noite anterior e asse ou grelhe em 15 minutos. Peixe já assado dura só 2 dias na geladeira.' },
  salmao: { fresco: 'Salmão fica melhor feito na hora: porcione cru, seque bem, embrulhe cada pedaço em filme e congele (até 3 meses), passe para a geladeira na noite anterior e asse ou grelhe em 15 minutos.' },
  macarrao: { fresco: 'Macarrão fica melhor feito na hora (10 minutos). Para adiantar: cozinhe 2/3 do tempo do pacote, passe em água fria, escorra, misture um fio de azeite e guarde porcionado na geladeira (3 a 5 dias). Na hora, termina direto no molho quente. No freezer, só dentro de lasanha ou com molho.' },
  macarraoInt: { fresco: 'Macarrão fica melhor feito na hora (10 minutos). Para adiantar: cozinhe 2/3 do tempo do pacote, passe em água fria, escorra, misture um fio de azeite e guarde porcionado na geladeira (3 a 5 dias). Na hora, termina direto no molho quente. No freezer, só dentro de lasanha ou com molho.' },
  legumes: { acao: 'Branquear', onde: 'fogão', min: 12, ativo: 15, ordem: 5, dica: 'Para a semana, basta branquear: 30 s a 2 min em água fervente com sal e direto para água com gelo. Escorra muito bem antes do pote.' },
  salada: { acao: 'Higienizar e guardar', onde: 'pia', min: 0, ativo: 20, ordem: 6, dica: 'Folhas e ervas bem secas em pote com papel-toalha duram até 5 a 7 dias. Tempere só na hora. Cogumelo não se lava de molho: só pano úmido.' },
  ovo: { acao: 'Cozinhar', onde: 'fogão', min: 12, ativo: 3, ordem: 5, dica: 'Ovo cozido com casca dura até 7 dias na geladeira.' },
};
// ---------- Receita pronta ou montada na hora ----------
const semAcento = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Pratos que ficam ruins feitos com dias de antecedência (massa murcha, folha molhada, ovo borrachudo).
const MONTAR = /tapioca|crepioca|omelete|ovos? mexid|ovo frito|ovo pochê|sanduiche|sanduba|misto|wrap|burrito|taco|torrada|bruschetta|poke|sushi|temaki|salada|bowl|panqueca|crepe|waffle|cuscuz|pao de queijo de frigideira|beiju|pizza|esfiha aberta|hamb|burger|cachorro|lanche|toast|smoothie|vitamina|shake|suco|acai|frape|frapp/;
// Partes que dá para deixar prontas, achadas nos ingredientes.
const ADIANTA = [
  [/frango|peito de frango|sobrecoxa/, 'frango desfiado (ponha na água ou caldo fervendo com louro, 2 a 3 min em fogo alto, desligue, deixe 20 min tampado e confira que não ficou rosado no meio) ou em tiras, já temperado'],
  [/carne moida|patinho moido/, 'carne moída refogada'],
  [/carne|patinho|alcatra|maminha|file mignon|contrafile/, 'carne cozida ou grelhada, fatiada'],
  [/ovos? cozid/, 'ovos cozidos (duram até 7 dias com casca)'],
  [/atum|sardinha/, 'atum ou sardinha temperados num pote'],
  [/feijao|grao.de.bico|lentilha/, 'leguminosa cozida'],
  [/arroz|quinoa/, 'arroz ou quinoa cozidos'],
  [/batata|mandioca|abobora|inhame|mandioquinha/, 'tubérculo cozido ou assado'],
  [/brocolis|abobrinha|cenoura|vagem|legume|cogumelo|champignon|espinafre|couve|pimentao|berinjela/, 'legumes cozidos, salteados ou ralados'],
  [/molho|requeijao|creme de ricota|pasta|homus|pesto/, 'molho ou pasta num potinho'],
  [/cebola/, 'cebola picada (num pote fechado)'],
];
const NA_HORA = [
  [/crepe|panqueca/, 'os discos de massa (se quiser adiantar: faça, separe com papel-manteiga e congele até 2 meses; aqueça na frigideira)'],
  [/goma|tapioca|massa|ovo|ovos|farinha|aveia/, 'a massa (goma, ovos ou farinha)'],
  [/tomate|alface|rucula|folha|pepino|abacate/, 'tomate, folhas, pepino ou abacate (soltam água ou escurecem)'],
  [/pao|wrap|torrada|tortilha/, 'o pão ou o wrap (murcham)'],
  [/banana|maca|fruta|morango/, 'as frutas frescas'],
];
/** Se a receita vai pronta para o pote ou fica encaminhada para montar na hora. */
export function modoReceita(food) {
  const nm = semAcento(food.nome);
  const ingr = semAcento(food.ingr || '') + ' ' + nm;
  if (!MONTAR.test(nm)) return { modo: 'pronto' };
  const adiantar = [...new Set(ADIANTA.filter(([re]) => re.test(ingr)).map(([, t]) => t))];
  let naHora = [...new Set(NA_HORA.filter(([re]) => re.test(ingr)).map(([, t]) => t))];
  if (naHora.some((t) => t.startsWith('os discos'))) naHora = naHora.filter((t) => !t.startsWith('a massa'));
  return { modo: 'montar', adiantar: adiantar.slice(0, 4), naHora: naHora.slice(0, 3) };
}

const ONDE = { pressao: 'pressão', fogao: 'fogão', forno: 'forno', pia: 'pia' };

const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}` : `${m} min`);
export { dur };

function qtd(g) {
  if (g >= 1000) return `${(Math.round(g / 100) / 10).toLocaleString('pt-BR')} kg`;
  return `${Math.max(10, Math.round(g / 10) * 10)} g`;
}

/**
 * dias: [{ date, meals: [{ id, nome, kind, items: [{ food, g }] }] }] (os dias que este preparo cobre)
 * opts.geladeiraDias: quantos dias (a partir do preparo) ficam na geladeira; o resto vai para o freezer.
 * Devolve { tarefas, receitas, frescos, vespera, marmitas, tempo, porDia }.
 */
export function planoPreparo(dias, opts = {}) {
  const geladeiraDias = opts.geladeiraDias ?? 3;
  // Refeições que entram no preparo (padrão: almoço e jantar).
  const incluir = opts.incluir ? new Set(opts.incluir) : null;
  const acc = {};
  const receitas = {};
  const frescos = new Map();
  const porDia = [];
  let marmitas = 0, geladeira = 0, freezer = 0;
  dias.forEach((d, i) => {
    const linhas = [];
    for (const m of d.meals || []) {
      if (incluir ? !incluir.has(m.id) : m.kind !== 'principal' && !(m.items || []).some((x) => x.food?.receita || x.food?.id === 'ovo')) continue;
      const principal = m.kind === 'principal';
      const escolhida = !!incluir;
      const its = (m.items || []).filter((it) => it.food && it.g > 0);
      let entra = false, montar = false;
      for (const it of its) {
        const f = it.food;
        if (f.receita) {
          const r = (receitas[f.id] ||= { food: f, porcoes: 0, refeicoes: 0, ...modoReceita(f) });
          r.porcoes += it.g / (f.unidade?.g || 100);
          r.refeicoes++;
          if (r.modo === 'montar') montar = true;
          entra = true;
          continue;
        }
        const t = TAREFAS[f.id];
        if (!t) continue;
        if (!principal && !escolhida && f.id !== 'ovo') continue; // sem escolha: de café e lanches só ovo cozido entra no lote
        if (t.fresco) { frescos.set(t.fresco, [...(frescos.get(t.fresco) || []), f.nome]); continue; }
        const a = (acc[f.id] ||= { food: f, g: 0, porcoes: 0 });
        a.g += it.g; a.porcoes++;
        if (principal) entra = true;
      }
      if (!principal && entra && escolhida) linhas.push({ id: m.id, nome: m.nome, items: its, freezer: false, pote: false, montar });
      // Prato de montar na hora não vira marmita: os potinhos ficam prontos e a montagem leva poucos minutos.
      if (principal && entra && montar) linhas.push({ id: m.id, nome: m.nome, items: its, freezer: false, montar });
      else if (principal && entra) {
        marmitas++;
        if (i < geladeiraDias) geladeira++; else freezer++;
        linhas.push({ id: m.id, nome: m.nome, items: its, freezer: i >= geladeiraDias });
      }
    }
    porDia.push({ date: d.date, refeicoes: linhas });
  });

  const tarefas = Object.values(acc).map((a) => {
    const t = TAREFAS[a.food.id];
    const raw = RAW[a.food.id];
    const cru = raw ? a.g * raw.f : null;
    const porcao = Math.round(a.g / a.porcoes / 5) * 5;
    let quanto;
    if (a.food.porUnidade) { const n = Math.ceil(a.g / a.food.unidade.g); quanto = `${n} ${n > 1 ? a.food.unidade.nome + 's' : a.food.unidade.nome}`; }
    else if (cru) quanto = `${qtd(cru)} cru → rende cerca de ${qtd(a.g)} pronto`;
    else quanto = `${qtd(a.g)}`;
    return {
      id: a.food.id, nome: a.food.nome.replace(/\s*\(.*?\)/, '').replace(/ (cozid[oa]s?|grelhad[oa]s?|assad[oa]s?|refogad[oa]s?)$/i, '').replace(/^Ovo$/, 'Ovos'),
      acao: t.acao, onde: t.onde, min: t.min, ativo: t.ativo, ordem: t.ordem, dica: t.dica || '',
      quanto, porcoes: a.porcoes, porcao: a.food.porUnidade ? null : porcao,
    };
  }).sort((x, y) => x.ordem - y.ordem || y.min - x.min);

  const listaReceitas = Object.values(receitas).map((r) => ({ food: r.food, porcoes: Math.ceil(r.porcoes * 2) / 2, refeicoes: r.refeicoes, modo: r.modo, adiantar: r.adiantar || [], naHora: r.naHora || [] }))
    .sort((a, b) => b.porcoes - a.porcoes);

  // Tempo: o que fica no fogo/forno anda junto; o que pesa é o tempo de mão na massa.
  const ativo = tarefas.reduce((s, t) => s + t.ativo, 0) + listaReceitas.length * 25;
  const maisLongo = Math.max(0, ...tarefas.map((t) => t.min + 5), ...listaReceitas.map(() => 45));
  const montar = marmitas ? Math.ceil(marmitas * 1.5 / 5) * 5 + 5 : 0;
  const total = Math.ceil((Math.max(ativo, maisLongo) + montar) / 15) * 15;
  const vespera = [...new Set(tarefas.map((t) => TAREFAS[t.id].vespera).filter(Boolean))];
  return {
    tarefas, receitas: listaReceitas, frescos: [...frescos.keys()], vespera,
    marmitas: { total: marmitas, geladeira, freezer }, tempo: { total, ativo, montar }, porDia,
  };
}

/** Datas que um preparo cobre: do dia do preparo até a véspera do próximo (máx. 7 dias). */
export function diasDoPreparo(cfg, hoje) {
  const dias = (cfg?.dias?.length ? cfg.dias : [0]).map(Number).sort((a, b) => a - b);
  const dow = new Date(hoje + 'T12:00:00Z').getUTCDay();
  // Próximo dia de preparo (hoje conta).
  const ate = (alvo) => (alvo - dow + 7) % 7;
  const prox = dias.reduce((best, d) => (ate(d) < ate(best) ? d : best), dias[0]);
  const ini = add(hoje, ate(prox));
  const depois = dias.length > 1 ? dias.map((d) => (d - prox + 7) % 7).filter((x) => x > 0).sort((a, b) => a - b)[0] : 7;
  return { inicio: ini, dias: Array.from({ length: depois }, (_, i) => add(ini, i)), diaSemana: prox };
}
const add = (date, n) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export { ONDE };

// ---------- Semana simplificada para o preparo ----------
// Com o preparo ligado, almoço e jantar da semana usam poucas bases (2 carnes, 2 carboidratos,
// 1 feijão), que dá para cozinhar de uma vez. Muda de uma semana para a outra.
const LOTE_PROT = ['frango', 'carneMoida', 'patinho', 'alcatra', 'coxaFrango', 'lombo', 'tofu', 'ovo'];
const LOTE_CARB2 = ['batataDoce', 'batata', 'mandioca', 'abobora', 'mandioquinha', 'arrozInt'];
const LOTE_LEG = ['feijaoCarioca', 'feijaoPreto', 'feijaoCarioca', 'lentilha'];

/** Índice da semana de preparo de uma data (dn = dias desde 1970) para o dia da semana do preparo. */
export function semanaDoPreparo(dn, diaPreparo = 0) {
  const dow = (dn + 4) % 7; // 01/01/1970 foi quinta
  return Math.floor((dn - ((dow - diaPreparo + 7) % 7)) / 7);
}

export function loteDaSemana(semana, excluded = [], foodById = {}) {
  const ok = (id) => foodById[id] && !excluded.includes(id);
  const roda = (l, k) => { const a = [...new Set(l.filter(ok))]; return a.length ? a[((semana * k) % a.length + a.length) % a.length] : null; };
  // Uma ave e uma carne vermelha (ou o que estiver liberado).
  const p1 = roda(['frango', 'frango', 'coxaFrango'], 1) || roda(LOTE_PROT, 1);
  const p2 = roda(['carneMoida', 'patinho', 'alcatra', 'carneMoida', 'lombo'].filter((x) => x !== p1), 1) || roda(LOTE_PROT.filter((x) => x !== p1), 1);
  const carb1 = ok('arroz') ? 'arroz' : roda(LOTE_CARB2, 1);
  const carb2 = roda(LOTE_CARB2.filter((x) => x !== carb1), 1);
  const leg = roda(LOTE_LEG, 1);
  return { prot: [p1, p2].filter(Boolean), carb: [carb1, carb2].filter(Boolean), leg: leg ? [leg] : [] };
}

// ---------- Ingredientes da semana (3 × 3) ----------
// Escolhe até 3 proteínas, 3 carboidratos e 3 legumes; o app sugere os pratos da semana,
// o que deixar pronto de cada ingrediente e como terminar cada prato em poucos minutos.
export const OPCOES_3X3 = {
  prot: ['frango', 'coxaFrango', 'carneMoida', 'patinho', 'alcatra', 'lombo', 'tilapia', 'merluza', 'salmao', 'ovo', 'tofu'],
  carb: ['arroz', 'arrozInt', 'batata', 'batataDoce', 'mandioca', 'mandioquinha', 'abobora', 'macarrao', 'quinoa', 'cuscuz'],
};
export const LEGUMES_3X3 = ['Brócolis', 'Couve-flor', 'Vagem', 'Cenoura', 'Abobrinha', 'Pimentão', 'Berinjela', 'Espinafre', 'Chuchu', 'Quiabo', 'Beterraba', 'Cogumelos'];

// Método de finalização de cada proteína (o 1º é o principal; o 2º dá outro prato com o mesmo ingrediente).
const METODOS = {
  frango: ['grelhar', 'panela'], coxaFrango: ['assar', 'panela'], carneMoida: ['panela', 'assar'], patinho: ['panela', 'grelhar'],
  alcatra: ['grelhar', 'panela'], lombo: ['assar', 'grelhar'], tilapia: ['grelhar', 'assar'], merluza: ['assar', 'panela'],
  salmao: ['assar', 'grelhar'], ovo: ['grelhar', 'assar'], tofu: ['grelhar', 'assar'],
};
export const METODO_NOME = { grelhar: 'Grelhado', assar: 'Assado', panela: 'De panela' };
const ADJ = {
  grelhar: { frango: 'Frango grelhado', alcatra: 'Bife de alcatra', patinho: 'Bife de patinho', lombo: 'Bisteca de lombo', tilapia: 'Tilápia grelhada', salmao: 'Salmão grelhado', ovo: 'Omelete', tofu: 'Tofu grelhado' },
  assar: { coxaFrango: 'Sobrecoxa assada', lombo: 'Lombo assado', carneMoida: 'Almôndegas de forno', tilapia: 'Tilápia assada', merluza: 'Merluza assada', salmao: 'Salmão assado', ovo: 'Fritada de forno', tofu: 'Tofu assado' },
  panela: { frango: 'Frango ao molho (ou estrogonofe)', coxaFrango: 'Sobrecoxa ensopada', carneMoida: 'Carne moída ao molho', patinho: 'Carne de panela', alcatra: 'Picadinho de alcatra', merluza: 'Peixe ensopado' },
};
const CARB_NOME = { arroz: 'arroz', arrozInt: 'arroz integral', batata: 'batatas', batataDoce: 'batata-doce', mandioca: 'mandioca', mandioquinha: 'purê de mandioquinha', abobora: 'abóbora', macarrao: 'macarrão', quinoa: 'quinoa', cuscuz: 'cuscuz' };

// O que deixar pronto de cada ingrediente e quanto tempo dura.
export const PRE_PREPARO = {
  frango: ['Porcione em filés ou tiras e embrulhe cada porção em filme. Se quiser, salmoura na véspera.', '2 dias na geladeira · 3 meses no freezer'],
  coxaFrango: ['Salmoura de 6 a 12 h, seque e porcione por assadeira.', '2 dias na geladeira · 3 meses no freezer'],
  carneMoida: ['Refogue tudo de uma vez e porcione, ou modele almôndegas cruas com legumes ralados e congele soltas.', '2 a 3 dias na geladeira · 3 meses no freezer'],
  patinho: ['Corte em cubos para panela ou bifes para grelhar e porcione cru. Na panela de pressão, faça já o ensopado e congele no molho.', '2 dias na geladeira · 3 meses no freezer'],
  alcatra: ['Bifes ou tiras porcionados em filme. Sal por fora na véspera deixa mais macia.', '2 dias na geladeira · 3 meses no freezer'],
  lombo: ['Salmoura de até 12 h. Peça inteira para assar ou bistecas porcionadas.', '2 dias na geladeira · 3 meses no freezer'],
  tilapia: ['Seque bem os filés, tempere de leve e congele um a um em filme.', '1 dia na geladeira · 3 meses no freezer'],
  merluza: ['Seque bem os filés e congele um a um em filme.', '1 dia na geladeira · 3 meses no freezer'],
  salmao: ['Porcione, seque e congele cada pedaço em filme. Um pouco de sal por fora na véspera firma a carne.', '1 dia na geladeira · 3 meses no freezer'],
  ovo: ['Nada a adiantar além de deixar recheios (legumes, ervas) prontos. Ovos cozidos duram 7 dias com casca.', 'Ovo cru: na geladeira, até o prazo da caixa'],
  tofu: ['Escorra, prense com papel-toalha e corte em cubos ou fatias.', '3 a 4 dias na geladeira em água trocada'],
  arroz: ['Faça pelo menos 1 kg, tire um pouco antes do ponto, espalhe numa assadeira e porcione.', '2 a 3 dias na geladeira · 1 a 2 meses no freezer'],
  arrozInt: ['Deixe de molho por algumas horas e cozinhe com 3 partes de água. Esfrie espalhado e porcione.', '2 a 3 dias na geladeira · 1 a 2 meses no freezer'],
  batata: ['Corte e cozinhe al dente (garfo entra com leve resistência), choque em água fria. Guarde coberta de água com sal. Para o freezer, só em purê.', '3 a 5 dias na geladeira · purê 3 meses no freezer'],
  batataDoce: ['Cozinhe ou asse al dente em pedaços.', '5 dias na geladeira · 3 meses no freezer'],
  mandioca: ['Descasque e cozinhe na pressão por uns 20 min, até ficar macia mas inteira.', '4 a 5 dias na geladeira · 3 meses no freezer'],
  mandioquinha: ['Cozinhe al dente. Para o freezer, prefira em purê (deixe mais mole: firma ao reaquecer).', '4 a 5 dias na geladeira · purê 3 meses no freezer'],
  abobora: ['Corte em cubos e asse a 180 °C por uns 30 min (ou branqueie 2 a 3 min).', '5 dias na geladeira · 3 meses no freezer'],
  macarrao: ['Cozinhe no dia. Para adiantar: 2/3 do tempo do pacote, água fria, escorra e misture um fio de azeite.', 'Pré-cozido: 3 a 5 dias na geladeira'],
  quinoa: ['Lave esfregando, cozinhe e esfrie espalhada.', '3 a 5 dias na geladeira · 2 meses no freezer'],
  cuscuz: ['Melhor feito na hora: hidrata em 5 minutos.', 'Pronto: 2 dias na geladeira'],
  'Brócolis': ['Branqueie os floretes 30 s a 1 min. Os talos viram cubos de tempero.', '5 a 7 dias na geladeira'],
  'Couve-flor': ['Branqueie os floretes 1 a 2 min.', '5 a 7 dias na geladeira'],
  Vagem: ['Branqueie 30 s a 1 min, conforme a espessura.', '5 a 7 dias na geladeira'],
  Cenoura: ['Para salada, rale crua. Em pedaços, branqueie 1 a 2 min.', '4 a 7 dias na geladeira'],
  Abobrinha: ['Corte e branqueie 30 s ou guarde crua cortada.', '4 a 5 dias na geladeira'],
  'Pimentão': ['Corte em tiras e branqueie 30 s.', '5 a 7 dias na geladeira'],
  Berinjela: ['Não congela sozinha. Corte na hora ou faça já um refogado (caponata, ratatouille).', 'Refogada: 4 dias na geladeira · 3 meses no freezer'],
  Espinafre: ['Higienize e branqueie 30 s. Esprema bem antes de guardar.', '3 a 4 dias na geladeira'],
  Chuchu: ['Descasque, corte e branqueie 1 min. Não vai sozinho ao freezer.', '4 a 5 dias na geladeira'],
  Quiabo: ['Rodelas com bastante sal por 30 min, lave e branqueie 1 min.', '5 a 7 dias na geladeira'],
  Beterraba: ['Cozinhe inteira com casca (pressão uns 20 min) ou rale crua para salada. Branqueie por último, porque tinge a água.', '5 a 7 dias na geladeira'],
  Cogumelos: ['Limpe com pano úmido, sem molhar. Corte na hora de usar.', '4 a 5 dias na geladeira'],
};

const FINALIZA = {
  grelhar: ['Frigideira vazia bem quente, fio de óleo, a proteína seca. Doure sem mexer e vire uma vez. Tire, ponha alho, os legumes e o {carb} na mesma panela por 3 a 4 min.', '~15 min'],
  assar: ['Forno no máximo, proteína na grade{carbForno}. Depois de 20 min, baixe para 180 °C sem abrir a porta; os legumes branqueados entram nos últimos 15 a 20 min.{carbFora}', '15 min + forno'],
  panela: ['No dia do preparo: doure a proteína em levas, refogue os cubos de tempero no fundo, volte a carne com pouco líquido e cozinhe tampado. Faça 3 ou 4 porções e congele. No dia de comer: esquente a porção tampada uns 10 min, com os legumes no fim, e sirva com {carb}.', '~10 min'],
};
// Carboidratos que assam junto com a carne; os outros são aquecidos à parte.
const VAI_AO_FORNO = new Set(['batata', 'batataDoce', 'mandioca', 'mandioquinha', 'abobora']);

/** Monta até `n` pratos combinando as escolhas. Usa um 2º método quando a proteína se repete. */
export function pratos3x3({ prot = [], carb = [], veg = [] } = {}, nomeDe = (id) => id, n = 5) {
  if (!prot.length || !carb.length) return [];
  const out = [];
  const usos = {};
  const total = Math.min(n, Math.max(prot.length, carb.length, veg.length, 3) + 2, prot.length * carb.length * Math.max(1, veg.length));
  for (let i = 0; i < total; i++) {
    const p = prot[i % prot.length];
    const v = veg.length ? veg[(i + 1) % veg.length] : '';
    const k = (usos[p] = (usos[p] ?? -1) + 1);
    const ms = METODOS[p] || ['grelhar'];
    const metodo = ms[k % ms.length];
    // Macarrão pede molho: não vai com assado (exceto almôndegas).
    const casa = (x) => !(x === 'macarrao' && metodo === 'assar' && p !== 'carneMoida');
    const i0 = i + Math.floor(i / prot.length);
    const c = carb.map((_, j) => carb[(i0 + j) % carb.length]).find(casa) || carb[i0 % carb.length];
    const base = ADJ[metodo]?.[p] || `${nomeDe(p)}`;
    const carbNome = CARB_NOME[c] || nomeDe(c).toLowerCase();
    const nome = `${base} com ${carbNome}${v ? ` e ${v.toLowerCase()}` : ''}`;
    const [passo, tempo] = FINALIZA[metodo];
    const forno = VAI_AO_FORNO.has(c);
    const txt = passo.replace('{carbForno}', forno ? ` e ${carbNome} pré-cozido embaixo` : '').replace('{carbFora}', forno ? '' : ` Aqueça o ${carbNome} à parte na hora de servir.`).replace('{carb}', carbNome);
    out.push({ prot: p, carb: c, veg: v, metodo, nome, passo: txt, tempo });
  }
  return out;
}
