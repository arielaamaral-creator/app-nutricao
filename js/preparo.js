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
  carneMoida: { acao: 'Refogar', onde: 'fogão', min: 20, ativo: 15, ordem: 4, dica: 'Faça uma base neutra (cebola, alho, tomate) e varie o tempero ao montar. Congela muito bem com o molho. Para hambúrguer ou almôndega com legumes, veja o guia Carne moída com legumes.' },
  tilapia: { fresco: 'Peixe fica melhor feito na hora: seque bem os filés crus, tempere de leve e congele um a um, embrulhados em filme (até 3 meses). Passe para a geladeira na noite anterior e asse ou grelhe em 15 minutos. Peixe já assado dura só 2 dias na geladeira.' },
  merluza: { fresco: 'Peixe fica melhor feito na hora: seque bem os filés crus, tempere de leve e congele um a um, embrulhados em filme (até 3 meses). Passe para a geladeira na noite anterior e asse ou grelhe em 15 minutos. Peixe já assado dura só 2 dias na geladeira.' },
  salmao: { fresco: 'Salmão fica melhor feito na hora: porcione cru, seque bem, embrulhe cada pedaço em filme e congele (até 3 meses), passe para a geladeira na noite anterior e asse ou grelhe em 15 minutos.' },
  macarrao: { fresco: 'Macarrão fica melhor feito na hora (10 minutos). Para adiantar: cozinhe 2/3 do tempo do pacote, passe em água fria, escorra, misture um fio de azeite e guarde porcionado na geladeira (3 a 5 dias). Na hora, termina direto no molho quente. No freezer, só dentro de lasanha ou com molho.' },
  macarraoInt: { fresco: 'Macarrão fica melhor feito na hora (10 minutos). Para adiantar: cozinhe 2/3 do tempo do pacote, passe em água fria, escorra, misture um fio de azeite e guarde porcionado na geladeira (3 a 5 dias). Na hora, termina direto no molho quente. No freezer, só dentro de lasanha ou com molho.' },
  legumes: { acao: 'Branquear', onde: 'fogão', min: 12, ativo: 15, ordem: 5, dica: 'Para a semana, basta branquear: 30 s a 2 min em água fervente com sal e direto para água com gelo. Escorra muito bem antes do pote.' },
  salada: { acao: 'Higienizar e guardar', onde: 'pia', min: 0, ativo: 20, ordem: 6, dica: 'Folhas e ervas bem secas em pote com papel-toalha duram até 5 a 7 dias. Tempere só na hora. Cogumelo não se lava de molho: só pano úmido.' },
  ovo: { acao: 'Cozinhar', onde: 'fogão', min: 12, ativo: 3, ordem: 5, dica: 'Ovo cozido com casca dura até 7 dias na geladeira.' },
};
// Passo a passo de cada preparo (abre ao tocar em "Como fazer").
const PASSOS = {
  "arroz": [
  "Para cada xícara de arroz, separe 2 xícaras de água e ponha para ferver.",
  "Numa panela larga, um fio de óleo, cebola picada (ou 2 cubos) e alho. Refogue até a cebola ficar transparente.",
  "Junte o arroz seco e mexa por 1 minuto, até todos os grãos ficarem brilhantes.",
  "Despeje a água fervendo e o sal (1 colher de chá rasa por xícara). Mexa uma vez, tampe e deixe em fogo baixo por 15 a 18 minutos.",
  "Quando a água secar, desligue e destampe. Espalhe numa assadeira e deixe o vapor sair por 5 a 10 minutos.",
  "Divida nos potes, tampe só depois de parar o vapor e guarde."
  ],
  "arrozInt": [
  "Lave o arroz e deixe de molho por 1 a 2 horas (opcional, deixa mais macio). Escorra.",
  "Ponha para ferver 3 xícaras de água para cada xícara de arroz.",
  "Refogue cebola e alho num fio de óleo, junte o arroz e mexa por 1 minuto.",
  "Junte a água fervendo e o sal, tampe e cozinhe em fogo baixo por 30 a 40 minutos, até secar.",
  "Espalhe numa assadeira até parar o vapor e divida nos potes."
  ],
  "quinoa": [
  "Ponha a quinoa numa peneira fina e lave em água corrente, esfregando com a mão, até parar de fazer espuma.",
  "Leve à panela com 2 xícaras de água para cada xícara de quinoa e uma pitada de sal.",
  "Quando ferver, tampe e deixe em fogo baixo por 15 minutos, até aparecer um 'fiozinho' em volta de cada grão.",
  "Desligue, deixe tampado por 5 minutos, solte com um garfo e espalhe para esfriar.",
  "Divida nos potes."
  ],
  "feijao": [
  "Na véspera: escolha os grãos, lave e deixe de molho em bastante água por 8 a 24 horas, trocando a água pelo menos uma vez.",
  "Escorra e lave. Na panela de pressão fria, um fio de óleo, cebola e alho; ligue o fogo e refogue 2 minutos.",
  "Junte o feijão, 2 folhas de louro, sal (1 colher de chá por xícara de feijão seco) e água quente cobrindo cerca de dois dedos acima dos grãos. Não passe da metade da panela.",
  "Feche e, quando começar a chiar, abaixe o fogo para o mínimo. Conte 15 a 25 minutos.",
  "Desligue e espere a pressão sair sozinha. Confira se está macio; se não, mais 5 minutos.",
  "Para engrossar: bata uma concha de feijão com caldo e devolva à panela.",
  "Coe os grãos nos potes, complete com o caldo e deixe destampado até parar o vapor. Tampe e guarde."
  ],
  "graoBico": [
  "Na véspera: deixe de molho em bastante água por 12 a 24 horas, trocando a água uma vez.",
  "Escorra e ponha na panela de pressão com água cobrindo dois dedos acima, sal e louro. Sem cebola nem alho, para servir em salada também.",
  "Quando começar a chiar, fogo mínimo por 20 a 25 minutos. Espere a pressão sair sozinha.",
  "Escorra e guarde a água do cozimento num pote (serve para homus e sopas).",
  "Divida os grãos nos potes com um pouco da água."
  ],
  "lentilha": [
  "Lave a lentilha numa peneira (não precisa de molho).",
  "Refogue cebola e alho num fio de óleo.",
  "Junte a lentilha, 3 xícaras de água quente para cada xícara, sal e 1 folha de louro.",
  "Cozinhe com a panela tampada em fogo baixo por 20 a 25 minutos, até ficar macia mas inteira.",
  "Divida nos potes com o caldo e deixe esfriar destampado."
  ],
  "batata": [
  "Lave bem, descasque se quiser e corte em pedaços do mesmo tamanho.",
  "Ponha numa panela com água fria cobrindo e 1 colher de chá de sal. Leve ao fogo.",
  "Conte 10 a 15 minutos depois de ferver: o garfo deve entrar com leve resistência.",
  "Escorra e passe para uma tigela com água fria para parar o cozimento.",
  "Guarde num pote coberta de água com um pouco de sal (3 a 5 dias). Para o freezer, amasse e faça purê."
  ],
  "batataDoce": [
  "Lave bem com escova. Corte em rodelas grossas ou cubos, com ou sem casca.",
  "Para assar: espalhe numa assadeira, fio de azeite e sal, e asse a 200 °C por 25 a 35 minutos, virando na metade.",
  "Para cozinhar: água com sal até o garfo entrar com leve resistência (12 a 15 minutos) e água fria em seguida.",
  "Deixe esfriar espalhada e divida nos potes."
  ],
  "mandioca": [
  "Corte as pontas, faça um corte na casca de cima a baixo e puxe a casca grossa. Corte em pedaços e tire o fio do meio.",
  "Na panela de pressão, cubra com água e 1 colher de chá de sal.",
  "Quando começar a chiar, fogo mínimo por 15 a 20 minutos. Espere a pressão sair.",
  "Teste com o garfo: macia, mas sem desmanchar. Escorra.",
  "Deixe esfriar e divida nos potes ou congele em pedaços."
  ],
  "mandioquinha": [
  "Lave, descasque e corte em pedaços iguais.",
  "Cozinhe em água com sal por 10 a 12 minutos: ela cozinha rápido, fique de olho.",
  "Escorra. Para purê, amasse ainda quente com um pouco de leite ou do caldo do cozimento e uma colher de manteiga.",
  "Deixe o purê mais mole do que você gosta: ele firma ao reaquecer. Divida nos potes."
  ],
  "abobora": [
  "Para descascar com segurança, deixe 2 a 3 minutos no micro-ondas (ou em água quente) para amolecer a casca.",
  "Tire as sementes e corte em cubos do mesmo tamanho.",
  "Espalhe numa assadeira, fio de azeite, sal e, se quiser, alecrim ou páprica.",
  "Asse a 200 °C por 25 a 30 minutos, até dourar nas bordas.",
  "Deixe esfriar espalhada e divida nos potes."
  ],
  "inhame": [
  "Lave bem com escova (use luvas: a casca pode coçar).",
  "Descasque, corte em pedaços e cozinhe em água com sal por 15 a 20 minutos.",
  "Escorra quando o garfo entrar com leve resistência.",
  "Guarde coberto de água com sal na geladeira ou congele em pedaços."
  ],
  "frango": [
  "Na véspera (opcional): salmoura de 1 colher de sopa de sal grosso por litro de água, na geladeira, 6 a 12 horas.",
  "Escorra e seque bem com papel-toalha. Se os filés forem grossos, abra ao meio para ficarem da mesma espessura.",
  "Tempere com alho, pimenta e ervas (se não fez salmoura, ponha sal também).",
  "Forno bem quente (220 °C ou o máximo). Arrume numa assadeira sem amontoar e asse por 15 minutos.",
  "Baixe para 180 °C e asse mais 10 a 15 minutos. Pronto quando o centro não estiver rosado (74 °C no termômetro).",
  "Deixe descansar 5 minutos, fatie ou desfie e divida nos potes."
  ],
  "coxaFrango": [
  "Na véspera (opcional): salmoura de 1 colher de sopa de sal grosso por litro de água, 6 a 12 horas na geladeira.",
  "Seque bem e tempere com alho, páprica, pimenta e ervas.",
  "Forno no máximo. Se tiver, use uma grade sobre a assadeira.",
  "Asse 20 minutos no máximo, depois baixe para 180 °C por mais 25 a 30 minutos.",
  "Pronto quando, ao furar perto do osso, o caldo sair claro. Deixe esfriar e divida nos potes."
  ],
  "patinho": [
  "Na véspera (opcional): salgue por fora (cerca de 15 g de sal por quilo), embrulhe em filme e deixe na geladeira.",
  "Corte em cubos ou bifes. Seque com papel-toalha.",
  "Panela de pressão aberta, bem quente, fio de óleo. Doure a carne em pequenas levas, sem amontoar, e reserve.",
  "No mesmo fundo, refogue cebola, alho e, se quiser, cenoura e uma colher de extrato de tomate.",
  "Volte a carne e junte água quente só até a metade da altura dela. Feche e cozinhe 25 a 30 minutos depois de chiar, em fogo baixo.",
  "Confira se está macia, acerte o sal e divida nos potes com o molho."
  ],
  "alcatra": [
  "Corte em bifes de 1 a 1,5 cm, contra as fibras. Na véspera, salgue por fora se quiser.",
  "Seque bem com papel-toalha e tempere com pimenta.",
  "Aqueça a frigideira vazia em fogo alto por 2 a 3 minutos. Ponha um fio de óleo.",
  "Coloque poucos bifes de cada vez e não mexa por 1 a 2 minutos. Vire uma vez e deixe mais 1 a 2 minutos.",
  "Tire e deixe descansar 3 minutos antes de fatiar. Para a marmita, deixe um pouco mal passado: termina ao reaquecer."
  ],
  "lombo": [
  "Na véspera (opcional): salmoura de 1 colher de sopa de sal grosso por litro de água, até 12 horas na geladeira.",
  "Seque bem e tempere com alho, pimenta, mostarda ou ervas.",
  "Forno no máximo por 20 minutos, depois baixe para 180 °C sem abrir a porta.",
  "Asse mais 25 a 35 minutos, até o centro não estar rosado (63 a 70 °C no termômetro).",
  "Deixe descansar 10 minutos antes de fatiar e divida nos potes."
  ],
  "carneMoida": [
  "Aqueça uma frigideira larga bem quente com um fio de óleo.",
  "Espalhe a carne em pedaços pequenos e deixe dourar sem mexer por 2 minutos. Depois solte com a colher.",
  "Abra um espaço no meio, ponha cebola e alho e deixe dourar ali antes de misturar.",
  "Junte tomate picado, cenoura ralada ou outro legume que quiser, sal e pimenta.",
  "Cozinhe até secar o líquido. Deixe esfriar e divida nos potes (congela muito bem)."
  ],
  "legumes": [
  "Ponha uma panela grande de água para ferver com 1 colher de sopa de sal por litro. Ao lado, uma tigela com água e muito gelo.",
  "Corte os legumes em pedaços do mesmo tamanho, separados por tipo.",
  "Mergulhe um tipo de cada vez: verdes finos 30 segundos, brócolis e vagem 1 minuto, cenoura e couve-flor 1 a 2 minutos.",
  "Tire com escumadeira e passe direto para a água gelada até esfriar por completo.",
  "Escorra muito bem (seque com pano limpo) e guarde em potes fechados. Duram 5 a 7 dias."
  ],
  "salada": [
  "Tire as folhas do talo e descarte as estragadas.",
  "Lave folha por folha em água corrente.",
  "Deixe de molho em água com sanitizante próprio para alimentos, na medida do rótulo, pelo tempo indicado.",
  "Enxágue e seque muito bem (centrífuga ou pano limpo).",
  "Guarde num pote grande com papel-toalha no fundo e por cima, sem apertar. Tomate, pepino e cenoura ralada em potes separados."
  ],
  "ovo": [
  "Ponha os ovos numa panela e cubra com água fria.",
  "Quando ferver, conte 9 a 10 minutos para gema firme (7 para gema cremosa).",
  "Passe para água com gelo por 5 minutos.",
  "Guarde com casca na geladeira, num pote. Duram até 7 dias."
  ]
  };
const passosDe = (id) => PASSOS[id] || PASSOS[/^feijao/.test(id) ? 'feijao' : ''] || [];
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
        const a = (acc[f.id] ||= { food: f, g: 0, porcoes: 0, pessoas: {} });
        a.g += it.g; a.porcoes++;
        // Minha casa: quanto de cada coisa é de cada pessoa (quem cozinha separa as porções).
        const quem = m.pessoa || 'Você';
        a.pessoas[quem] = (a.pessoas[quem] || 0) + it.g;
        if (principal) entra = true;
      }
      const nome = m.pessoa ? `${m.nome} · ${m.pessoa}` : m.nome;
      if (!principal && entra && escolhida) linhas.push({ id: m.id, nome, items: its, freezer: false, pote: false, montar });
      // Prato de montar na hora não vira marmita: os potinhos ficam prontos e a montagem leva poucos minutos.
      if (principal && entra && montar) linhas.push({ id: m.id, nome, items: its, freezer: false, montar });
      else if (principal && entra) {
        marmitas++;
        if (i < geladeiraDias) geladeira++; else freezer++;
        linhas.push({ id: m.id, nome, items: its, freezer: i >= geladeiraDias });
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
      acao: t.acao, onde: t.onde, min: t.min, ativo: t.ativo, ordem: t.ordem, dica: t.dica || '', passos: passosDe(a.food.id),
      quanto, porcoes: a.porcoes, porcao: a.food.porUnidade ? null : porcao,
      divisao: Object.keys(a.pessoas).length > 1 ? Object.entries(a.pessoas).map(([nome, g]) => ({ nome, quanto: a.food.porUnidade ? `${Math.ceil(g / a.food.unidade.g)} ${a.food.unidade.nome}${Math.ceil(g / a.food.unidade.g) > 1 ? 's' : ''}` : `${qtd(g)} pronto` })) : null,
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
export { ONDE, passosDe };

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
