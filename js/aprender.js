// Textos de consulta doméstica. O catálogo é local e os links são opcionais.
import { tabelaConsulta } from './substituicao.js';
import { portionLabel } from './menu.js';
const estoque = ['Prazos por alimento · FoodSafety.gov', 'https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts'];
const resfriar = ['Resfriamento e higiene · FoodSafety.gov','https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety'];
const aquecer = ['Reaquecimento · FoodSafety.gov','https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures'];
const higiene = ['Higiene de frutas e verduras · Anvisa', 'https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/vinagre-e-detergente-nao-desinfetam-verduras-e-frutas'];
const geladeira = ['Conservação e descongelamento · Anvisa, p. 23', 'https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/educacao-e-pesquisa/educacao-em-vigilancia-sanitaria-para-a-sociedade/vigilancia-sanitaria-guia-didatico.pdf#page=23'];
const branq = ['Branqueamento · Universidade da Geórgia', 'https://nchfp.uga.edu/how/freeze/freeze-general-information/blanching-times/'];
const frango = ['Marinadas de aves · USDA','https://ask.fsis.usda.gov/article/What-is-the-safe-way-to-marinate-poultry'];
const bolsa = ['Transporte de refeições · Universidade de Wyoming', 'https://uwyoextension.org/uwnutrition/wp-content/uploads/2023/05/5-25-23-Pack-A-Safe-Lunch-podcast-transcript.pdf#page=2'];
const temp = ['Temperaturas de cozimento · FoodSafety.gov','https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures'];
const guia = (id, grupo, nome, resumo, blocos, fontes=[], ver=[]) => ({id, grupo, nome, resumo, blocos, fontes, ver});
const passos = (t,...itens) => ({t, passos:itens});
const dicas = (t,...itens) => ({t, dicas:itens});
const tabela = (t,...itens) => ({t, tabela:itens});
const frio='Congelamento', guarda='Conservação', pratica='Dia a dia', kit='Utensílios';
export const APRENDER = [
  guia('congelar',frio,'Como congelar uma refeição','Da panela ao freezer, com um exemplo de etiqueta.',[
    passos('Resfrie e separe as porções',
      'Divida a comida recém-preparada em recipientes rasos e limpos. Separe o suficiente para uma refeição em cada um.',
      'Refrigere logo. Não espere esfriar na bancada. Para uma panela grande de caldo, divida o conteúdo e use um banho de água e gelo por fora dos recipientes para acelerar o resfriamento.',
      'Quando a comida estiver fria, feche bem e congele a −18 °C ou menos. Em sacos próprios, retire o excesso de ar. Em potes com líquido, deixe espaço para a expansão.',
      'Identifique o alimento, o estado (cru ou cozido), as datas de preparo e congelamento e o número de porções. Deixe os mais antigos à frente.'),
    dicas('Exemplo de etiqueta','Feijão com caldo · cozido · 2 porções · preparado e congelado em 15/12.'),
    dicas('Quanto tempo pode ficar fora?', 'Descarte perecíveis que ficaram fora de refrigeração por mais de 2 horas, ou mais de 1 hora em ambiente acima de 32 °C. Some o tempo de transporte e de serviço. Congelar depois não corrige essa exposição.')
  ],[resfriar,estoque],['prazos','descongelar','potes']),
  guia('escolhas',frio,'O que congela bem?','Grãos, carnes, frutas, molhos e alimentos que perdem textura.',[
    tabela('Como guardar cada alimento',
      ['Feijão e lentilha','Porcione com um pouco do caldo para manter os grãos úmidos.'],
      ['Frango desfiado e carne moída cozida','Congele com um pouco do molho do preparo.'],
      ['Arroz e quinoa','Resfrie rapidamente em camada rasa e divida em porções pequenas.'],
      ['Pão fatiado','Intercale as fatias com papel próprio para alimentos e vede bem.'],
      ['Manga, banana e morango','Congele em pedaços soltos para bater em vitaminas ou cremes.'],
      ['Ervas, caldo e molho de tomate','Use formas pequenas e transfira os cubos firmes para sacos identificados.']),
    dicas('Deixe para a hora de servir',
      'Alface, pepino e tomate cru perdem firmeza. Para aproveitar o tomate congelado, prefira molhos e refogados.',
      'Iogurte, maionese e creme de leite podem se separar. Congele a base da preparação e finalize depois de aquecer.',
      'Ovo cozido fica borrachudo. Mantenha refrigerado e nunca congele ovos na casca. Batatas costumam ficar melhores em purê do que inteiras.')
  ],[estoque],['unidades','branquear']),
  guia('unidades',frio,'Congele sem grudar','Porções soltas, cubos de molho e sacos achatados.',[
    passos('Frutas, bolinhos e pão de queijo',
      'Disponha as unidades separadas em uma bandeja limpa que caiba no freezer. Use uma bandeja exclusiva e protegida para preparações com carne crua.',
      'Leve ao freezer até firmar. Transfira rapidamente para uma embalagem de congelamento, retire o excesso de ar e feche.',
      'Anote nome, data e se ainda precisa de cozimento. Retire apenas a quantidade da vez.'),
    dicas('Duas formas de ganhar espaço',
      'Para o molho, use uma forma de silicone exclusiva para salgados. Meça a capacidade de uma cavidade e anote na etiqueta para dosar os cubos.',
      'Para o caldo frio, use um saco próprio com fecho. Deixe espaço para expansão e congele deitado sobre uma assadeira. Depois organize em pé, com o nome visível.')
  ],[],['potes','materiais']),
  guia('branquear',frio,'Branqueamento de legumes','Tempos de fervura para cenoura, brócolis, vagem e outros.',[
    passos('Como preservar a cor e a textura',
      'Lave, corte em pedaços uniformes e separe por tipo. Prepare uma tigela com água potável e gelo.',
      'Mergulhe pequenas quantidades em bastante água fervente. Comece a contar assim que a água voltar a ferver.',
      'No fim do tempo indicado, transfira imediatamente para a água gelada. Resfrie por aproximadamente o mesmo tempo, até esfriar por completo.',
      'Escorra, seque, porcione e congele. Termine o cozimento ao preparar a refeição.'),
    tabela('Tempos na água fervente',['Cenoura em cubos ou rodelas','2 min'],['Brócolis em floretes de cerca de 4 cm','3 min'],['Couve-flor em floretes de cerca de 2,5 cm','3 min'],['Vagem','3 min'],['Ervilha fresca debulhada','1 min e 30 s'],['Pimentão em tiras','2 min']),
    dicas('Por que fazer isso?', 'O calor reduz a ação das enzimas que alteram cor, sabor e textura. O tempo varia com o corte. Para o preparo a vapor, consulte a tabela específica.')
  ],[branq],['unidades','folhas']),
  guia('descongelar',frio,'Descongelar e reaquecer','Da geladeira à mesa, com ou sem micro-ondas.',[
    dicas('Escolha o método',
      'Com antecedência, coloque o alimento em um recipiente fechado na geladeira. Peças grandes podem precisar de mais de uma noite. Deixe carnes cruas embaixo, com bandeja para conter vazamentos.',
      'Se usar a função descongelar do micro-ondas, transfira para um recipiente compatível e cozinhe ou reaqueça imediatamente.',
      'Evite a bancada e a água quente. Descongele apenas o necessário. Se descongelar carne crua para preparar uma refeição, cozinhe completamente antes de congelar a nova preparação.'),
    passos('Reaqueça por igual',
      'Na panela, junte um pouco de água aos grãos se estiverem secos. No micro-ondas, cubra com tampa apropriada com saída de vapor.',
      'Mexa ou gire a comida durante o aquecimento. Verifique com termômetro se as sobras atingiram pelo menos 74 °C em vários pontos, inclusive no centro.',
      'Sirva a porção aquecida. Finalize com folhas, ervas e itens crocantes.')
  ],[geladeira,aquecer],['prazos','marmitas']),
  guia('prazos',guarda,'Prazos de validade por alimento','Quanto tempo dura na geladeira ou no freezer?',[
    tabela('Geladeira a 4 °C ou menos',
      ['Frango cru, inteiro ou em pedaços','1 a 2 dias'],['Carne moída crua','1 a 2 dias'],['Bifes bovinos crus','3 a 5 dias'],['Sopas e ensopados','3 a 4 dias'],['Carnes e aves cozidas','3 a 4 dias'],['Ovo cozido','Até 7 dias']),
    tabela('Freezer a −18 °C ou menos',
      ['Frango cru em pedaços','9 meses'],['Carne moída crua','3 a 4 meses'],['Bifes bovinos crus','4 a 12 meses'],['Sopas e ensopados','2 a 3 meses'],['Carnes e aves cozidas','2 a 6 meses']),
    dicas('Como interpretar',
      'Os prazos consideram que a comida foi manipulada e resfriada corretamente. Na geladeira, conte desde a compra do produto fresco ou o preparo da refeição. Respeite o menor prazo entre o rótulo e a orientação aplicável.',
      'No freezer, os intervalos indicam a melhor qualidade se a temperatura for mantida continuamente. O congelamento não recupera comida já deteriorada.',
      'Para pratos mistos, siga o ingrediente de menor duração. Se houver dúvida sobre o tempo fora da geladeira, descarte. Aparência e cheiro normais não garantem segurança.')
  ],[estoque,resfriar],['geladeira','congelar']),
  guia('geladeira',guarda,'Organize a geladeira','Evite vazamentos, contaminação cruzada e desperdício.',[
    tabela('Onde guardar',['Parte de cima','Comida pronta, sobras protegidas e alimentos prontos para consumo.'],['Meio','Produtos em preparo e laticínios fechados, conforme o rótulo.'],['Parte inferior','Carnes, aves e peixes crus em potes vedados sobre bandeja, longe dos vegetais.'],['Gaveta','Frutas, verduras e legumes protegidos e separados das carnes.'],['Porta','Bebidas e condimentos que toleram as variações de temperatura. Evite ovos e leite.']),
    dicas('Revisão antes das compras',
      'Confira a temperatura com um termômetro e deixe espaço para o ar circular. Siga as indicações do manual para as zonas específicas do seu modelo.',
      'Anote a data ao abrir um produto. Confira o prazo depois de aberto e coloque na frente o que vence primeiro.',
      'Use tábuas diferentes para carnes cruas e alimentos prontos. Lave as mãos, as superfícies e os utensílios entre tarefas.')
  ],[geladeira,estoque],['folhas','marinadas']),
  guia('folhas',guarda,'Higiene e conservação de folhas','Da feira à salada, sem excesso de umidade.',[
    passos('Frutas, legumes e verduras para consumo cru',
      'Lave as mãos e limpe a bancada e a cuba. Descarte partes estragadas. Lave cada unidade e cada folha em água potável corrente.',
      'Escolha um sanitizante cujo rótulo autorize uso em alimentos. Siga exatamente a diluição e o tempo de contato do fabricante. Não misture produtos. Vinagre e detergente não desinfetam hortaliças.',
      'Enxágue com água potável. Escorra e seque bem com uma centrífuga limpa ou papel-toalha.'),
    dicas('Folhas mais crocantes',
      'Forre um pote limpo com papel-toalha, acomode as folhas soltas e tampe. Refrigere e troque o papel quando umedecer.',
      'Conserve o molho em outro pote e tempere só ao servir. Mantenha castanhas e sementes secas até a montagem.')
  ],[higiene],['saladas','materiais']),
  guia('marinadas',guarda,'Carnes e marinadas','Separe o tempero e guarde o frango cru com segurança.',[
    passos('Organize uma porção de cada vez',
      'Prepare o tempero em recipiente limpo. Se quiser usá-lo como molho, reserve uma parte antes de tocar na carne crua.',
      'Coloque a carne com o tempero em um pote ou saco próprio para alimentos e feche. Identifique como crua, com o corte, o tempero e a data.',
      'Marine sempre na geladeira. Para frango cru, respeite o prazo total de 1 a 2 dias sob refrigeração. Adicionar tempero não reinicia o prazo. Se for usar depois, congele logo.',
      'Descongele na geladeira, descarte a marinada que tocou na carne crua e use utensílios limpos para servir. Cozinhe o frango até atingir 74 °C na parte mais espessa, longe do osso.'),
    dicas('Para variar o sabor','Divida o frango em duas porções. Tempere uma com limão e alecrim e a outra com páprica e alho.')
  ],[frango,estoque,temp],['descongelar','potes']),
  guia('substituicao',pratica,'Tabela de substituição','Sem um alimento em casa? Veja o que vale o mesmo.',[
    dicas('Como usar',
      'Cada grupo mostra uma porção de referência e quanto de outro alimento entrega o mesmo nutriente principal: carboidrato nos pães e no arroz, proteína nas carnes, ovos e queijos, gordura nas castanhas e no azeite, calorias nas frutas e no feijão.',
      'No Plano, toque no alimento dentro da refeição: o app já mostra os substitutos com a quantidade calculada para a sua porção e troca só naquele dia.',
      'Troque dentro do mesmo grupo para a refeição continuar fazendo sentido: pão por cuscuz ou tapioca, arroz por batata ou macarrão, frango por peixe ou ovo.'),
    ...tabelaConsulta(portionLabel).map((g) => tabela(`${g.nome} · ${g.tipo}`, ['Referência', g.ref], ...g.linhas)),
  ],[],['marmitas']),
  guia('marmitas',pratica,'Marmitas para a semana','Escolha entre refeições completas e bases combináveis.',[
    dicas('Faça um roteiro antes de cozinhar',
      'Leia as receitas da semana de uma vez. Anote o que precisa de molho ou marinada, o que vai ao forno e o que pode esperar para a montagem.',
      'Agrupe tarefas repetidas. Se duas receitas usam cebola picada, prepare a quantidade total e separe a parte de cada prato. Mantenha os ingredientes crus separados dos prontos para consumo.'),
    passos('Planejamento',
      'Conte quantos almoços e jantares fará em casa ou levará. Para duas pessoas em três almoços, planeje seis porções. Desconte as que já estão no freezer.',
      'Confira os ingredientes em Plano → Compras. Antes de cozinhar, separe potes, tampas e etiquetas e libere espaço na geladeira.',
      'Comece pelo que demora mais, como feijão e carnes assadas. Prepare os vegetais separadamente e resfrie cada preparação assim que ficar pronta.',
      'Guarde na geladeira o que vai consumir dentro do prazo de cada alimento. Congele logo as porções para os outros dias.'),
    dicas('Duas maneiras de montar',
      'Refeição completa. Divida arroz, frango ao molho e legumes entre potes rasos. Guarde a salada à parte.',
      'Bases separadas. Congele o frango desfiado em porções. Use uma com arroz e legumes, outra para rechear uma panqueca e outra em uma sopa.'),
    dicas('No caminho para o trabalho','Saia com a marmita já fria. Use bolsa térmica com gelo reutilizável acima e abaixo do pote. Ao chegar, mantenha refrigerada até a hora de reaquecer.')
  ],[resfriar,bolsa],['congelar','prazos','materiais']),
  guia('saladas',pratica,'Salada no pote','Monte por camadas e preserve os itens crocantes.',[
    passos('Uma combinação para levar',
      'Separe um pote pequeno para o molho de limão e outro para as sementes. Escolha um recipiente alto para o restante.',
      'No fundo, coloque cenoura e grão-de-bico cozido já frio. Adicione o frango cozido e refrigerado, depois os complementos, como milho.',
      'Complete com folhas higienizadas e bem secas, sem apertar. Tampe e mantenha a salada refrigerada.',
      'Na hora de comer, vire em um prato, tempere e acrescente as sementes.'),
    dicas('Ao usar sobras','Anote quando cada ingrediente foi preparado. Use o menor prazo restante. Montar uma salada nova não prolonga a validade do frango.')
  ],[higiene,estoque],['folhas','marmitas']),
  guia('airfryer',pratica,'Air fryer no dia a dia','Como distribuir os alimentos, reaquecer e limpar o cesto.',[
    dicas('Antes de ligar','Seque a superfície dos legumes e corte pedaços de tamanho parecido. Distribua em uma camada, deixando espaço para circular o ar. Faça mais de uma rodada se precisar.',
      'Use somente acessórios autorizados para o modelo. Evite papel solto e não cubra as entradas de ar. Confira no manual se há necessidade de pré-aquecimento.'),
    dicas('Para dourar sem ressecar','Vire os pedaços na metade do preparo, se o manual permitir. Para sobras ou frango, confira se o centro chegou a 74 °C. A cor da superfície sozinha não indica o ponto.',
      'Prefira a air fryer para recuperar a crocância de assados e empanados. Use a panela para caldos e refeições com bastante molho.'),
    dicas('Depois do uso','Desligue da tomada e aguarde esfriar. Lave as partes removíveis conforme o manual, usando esponja macia. Seque bem. Nunca mergulhe a parte elétrica em água.')
  ],[temp],['materiais','descongelar']),
  guia('potes',kit,'Qual embalagem usar?','Vidro, plástico, alumínio, silicone ou saco com fecho.',[
    tabela('Escolha pelo uso',
      ['Vidro','Bom para molhos que mancham. Verifique se pode congelar ou aquecer. Evite choque térmico.'],
      ['Plástico com trava','Leve para levar ao trabalho. Verifique separadamente a indicação para freezer e micro-ondas, inclusive na tampa.'],
      ['Saco para freezer','Para porções achatadas de grãos, frutas ou carnes. Use material próprio para alimentos e descarte sacos de uso único.'],
      ['Forma de silicone','Útil para cubos de molho, café ou caldo. Separe formas para doces e salgados.'],
      ['Alumínio','Útil para gratinar no forno quando autorizado. Remova tampas de papel e transfira a comida para um prato compatível antes de usar o micro-ondas.'],
      ['Marmita com divisórias','Ajuda a separar acompanhamentos. Para líquidos, confira se a vedação de cada parte é independente.']),
    dicas('Cuide também das panelas', 'Antes do primeiro uso, lave e seque a panela. Confira se o fabricante recomenda algum preparo do revestimento. Para superfícies antiaderentes, prefira utensílios macios e evite esponjas abrasivas.'),
    dicas('Antes de comprar um conjunto','Teste uma unidade com a sua porção habitual. Confira se a tampa veda, se os potes empilham e se cabem na bolsa e no freezer. Substitua embalagens rachadas ou deformadas.')
  ],[],['materiais','unidades'])
];

export const MATERIAIS = [
  ['Para começar', [
    ['pote','Potes rasos com tampa','Escolha modelos empilháveis próprios para congelar. Teste a vedação e o tamanho com uma refeição.'],
    ['saco','Sacos para freezer com fecho','Economizam espaço para frutas e porções achatadas.'],
    ['etiqueta','Etiquetas e caneta permanente','Prefira etiquetas resistentes à umidade para identificar nome e datas.'],
    ['tabua','Tábuas de corte separadas','Diferencie por cor a de carnes cruas e a de alimentos prontos.'],
    ['sonda','Termômetro culinário de espeto','Mede o centro da comida. Limpe a haste entre as medições.'],
    ['termometro','Termômetro de geladeira e freezer','Confira a faixa de medição antes de comprar.'],
    ['higiene','Sanitizante para hortifrúti','Verifique no rótulo se o produto é indicado para alimentos.']
  ]],
  ['Para adiantar o preparo', [
    ['assadeira','Assadeira ou bandeja rasa','Meça a prateleira do freezer antes de escolher. Útil para congelar por unidade.'],
    ['forma','Forma de silicone com tampa','Para porções pequenas de molho, ervas ou caldo.'],
    ['centrifuga','Centrífuga de folhas','Para saladas frequentes. Um escorredor com papel-toalha também ajuda.'],
    ['balanca','Balança digital','A função tara desconta o peso do pote.'],
    ['medidor','Copo medidor','Procure graduação em mililitros fácil de ler.'],
    ['vapor','Cesto para vapor','Escolha um diâmetro compatível com a panela e a tampa.'],
    ['descascador','Descascador de legumes','Serve também para fazer fitas de cenoura e abobrinha.'],
    ['ralador','Ralador de quatro faces','Varia a espessura dos cortes e ocupa pouco espaço.'],
    ['mandolim','Fatiador tipo mandolim','Para muitas fatias uniformes. Use sempre o protetor de mãos.'],
    ['fue','Batedor de silicone (fuê)','Mistura molhos sem riscar o revestimento da panela.'],
    ['espremedor','Espremedor de limão','Ajuda a temperar saladas e marinadas sem sementes.'],
    ['processador','Miniprocessador','Prático para cebola, temperos e patês. Veja se é fácil de desmontar e lavar.']
  ]],
  ['Para cozinhar em quantidade', [
    ['pressao','Panela de pressão','Ajuda no preparo de grãos e carnes. Confira a capacidade útil e o limite de enchimento do manual.'],
    ['frigideira','Frigideira larga','Permite dourar pequenas porções sem amontoar os ingredientes.'],
    ['espatula','Espátula de silicone','Ajuda a tirar alimentos e molho da panela. Confira a temperatura suportada.'],
    ['air','Air fryer','Avalie a área útil do cesto, a voltagem e o espaço de ventilação na bancada.'],
    ['liquidificador','Liquidificador ou mixer','Para bater sopas e molhos. Observe no manual as restrições para líquidos quentes.']
  ]],
  ['Para organizar e transportar', [
    ['cesto','Cestos organizadores','Separe as porções por tipo sem bloquear a circulação de ar.'],
    ['divisorias','Marmita com divisórias','Mantém acompanhamentos separados. Verifique se a tampa veda cada compartimento.'],
    ['molho','Potinhos para molho','Escolha tampas com boa vedação para transportar o tempero à parte.'],
    ['bolsa','Bolsa térmica','Confira se comporta os potes e o gelo reutilizável.'],
    ['gelo','Placas de gelo reutilizáveis','Use uma acima e outra abaixo da refeição fria no transporte.']
  ]]
];
export const ITENS = MATERIAIS.flatMap(([,itens]) => itens);
export const CATALOGO = guia('materiais',kit,'Utensílios para comprar','Escolha os itens que faltam e acompanhe em Compras.',[]);
export const TEMAS = [...new Set(APRENDER.map(g => g.grupo))];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function procurar(termo,grupo='') {
  const palavras = norm(termo).split(/\s+/).filter(Boolean);
  return [CATALOGO,...APRENDER].filter(g => {
    if(grupo && g.grupo !== grupo) return false;
    const texto = norm([g.grupo,g.nome,g.resumo,...g.blocos.map(b => [b.t,...(b.passos||b.dicas||b.tabela)]),...(g === CATALOGO ? MATERIAIS : [])].flat(Infinity).join(' '));
    return palavras.every(p => texto.includes(p));
  });
}
