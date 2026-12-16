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
    dicas('Para ficar bom quando sair do freezer',
      'Cozinhe pensando no reaquecimento: tire do fogo um pouco antes do ponto (arroz, legumes e massas al dente). O calor de reaquecer termina o trabalho; o que já foi passado do ponto não melhora no freezer.',
      'Espere o vapor sumir antes de tampar. Vapor preso vira gota, a gota vira cristal de gelo e a comida resseca. Morna, sem vapor na tampa, já pode ir.',
      'Ar é o inimigo: encha os potes até uns 90%, aperte o saco para tirar o ar antes de fechar e embrulhe porções de carne em duas voltas bem justas de filme.',
      'No máximo duas refeições por pote. Pote grande obriga a descongelar tudo de uma vez.',
      'Creme de leite, requeijão e queijo ralado entram só na hora de reaquecer. Congele o estrogonofe ou o gratinado sem eles.'),
    dicas('Exemplo de etiqueta','Feijão com caldo · cozido · 2 porções · preparado e congelado em 15/12.'),
    dicas('Um freezer que gira',
      'Separe por gavetas ou cestos: temperos-base, carnes cruas porcionadas, pratos prontos e grãos, frutas e pães. Abrindo a porta, dá para contar quantas refeições estão prontas.',
      'O mais antigo vai para a frente. A meta é usar tudo em até 3 meses: o que passa disso quase sempre é algo que ninguém está com vontade de comer, e é melhor parar de fazer.',
      'Se o freezer virou depósito, comece com uma faxina: tire tudo, descarte o que não dá para saber o que é, use logo o que ainda está bom e limpe antes de reorganizar.'),
    dicas('Quanto tempo pode ficar fora?', 'Descarte perecíveis que ficaram fora de refrigeração por mais de 2 horas, ou mais de 1 hora em ambiente acima de 32 °C. Some o tempo de transporte e de serviço. Congelar depois não corrige essa exposição.')
  ],[resfriar,estoque],['prazos','descongelar','potes']),
  guia('escolhas',frio,'O que congela bem?','Grãos, carnes, frutas, molhos e alimentos que perdem textura.',[
    tabela('Como guardar cada alimento',
      ['Feijão e lentilha','Porcione com um pouco do caldo para manter os grãos úmidos.'],
      ['Frango desfiado e carne moída cozida','Congele com um pouco do molho do preparo.'],
      ['Arroz e quinoa','Resfrie rapidamente em camada rasa e divida em porções pequenas.'],
      ['Pão fatiado','Intercale as fatias com papel próprio para alimentos e vede bem.'],
      ['Manga, banana e morango','Congele em pedaços soltos para bater em vitaminas ou cremes.'],
      ['Ervas, caldo e molho de tomate','Use formas pequenas e transfira os cubos firmes para sacos identificados.'],
      ['Couve picada crua','Uma das poucas folhas que congelam bem sem cozinhar. Vai do saco direto para a panela quente.'],
      ['Mandioca, batata-doce, mandioquinha e inhame','Cozinhe al dente, em pedaços, e congele. Batata inglesa fica melhor congelada em purê.'],
      ['Ensopados, carne moída e molhos','São os que melhor aguentam o freezer: congelam no molho e voltam quase iguais.'],
      ['Bolo sem cobertura e pão fatiado','Embrulhe já frio. Cobertura de creme ou chocolate se coloca no dia.'],
      ['Empanados crus','Congele soltos numa bandeja e depois junte no saco. Vão do freezer direto para o forno ou air fryer.']),
    dicas('Vale a pena congelar?',
      'Congele quando isso poupa dinheiro (comprou em promoção ou em quantidade), poupa tempo (uma panela que vira várias refeições) ou evita desperdício (fruta madura, sobra planejada). Se não faz nenhuma das três coisas, não ocupe o freezer.',
      'Congele já no formato em que vai usar. Se a ideia é um ensopado, congele o ensopado pronto, e não a carne crua que ainda vai dar todo o trabalho.',
      'Legumes e folhas costumam render mais na geladeira da semana (veja Branqueamento) do que no freezer. Guarde o espaço do freezer para carnes, pratos prontos, grãos e temperos-base.'),
    dicas('Deixe para a hora de servir',
      'Alface, pepino e tomate cru perdem firmeza. Para aproveitar o tomate congelado, prefira molhos e refogados.',
      'Iogurte, maionese e creme de leite podem se separar. Congele a base da preparação e finalize depois de aquecer. O leite puro é a exceção: congela bem para usar cozido (molho branco, purê).',
      'Milho, ervilha, palmito e azeitona de conserva, depois de abertos, não vão sozinhos ao freezer. Dentro de um recheio ou molho pronto, podem ir.',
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
  guia('temperos',frio,'Temperos prontos no freezer','Cebola em cubos, pasta de alho e cubos de legumes para dar sabor.',[
    dicas('Por que começar por eles',
      'São os preparos que mais poupam tempo: uma tarde de trabalho cobre cerca de um mês de refogados. Arroz, feijão, molho e ensopado ficam prontos sem picar nada.',
      'Use um processador (o liquidificador transforma tudo em líquido) e formas de silicone com tampa. Sem tampa, o ar do freezer resseca e dá gosto de geladeira.'),
    passos('Cebola em cubos',
      'Lave, descasque e corte em quartos. Deixe os pedaços numa tigela com água fria enquanto trabalha: os olhos ardem bem menos.',
      'Escorra e processe aos poucos, sem encher o copo, em toques curtos. Pare entre um toque e outro para soltar com a espátula. O ponto é picadinho, não pasta: batida demais, a cebola amarga e solta água.',
      'Não ponha sal: ele puxa água e o cubo fica encharcado.',
      'Encha as cavidades da forma apertando com as costas de uma colher para tirar o ar, tampe e congele. Depois de firmes, os cubos podem ir para um saco fechado. Duram até 3 meses.',
      'Sem forma? Espalhe numa camada fina dentro de um saco com fecho, tire o ar, marque quadradinhos com as costas da faca e congele deitado.'),
    passos('Pasta de alho (vai para a geladeira)',
      'Processe os dentes descascados com um pouco de sal e de óleo até virar pasta ou ficar granulado, como preferir. Gotas de suco de limão coado ou de vinagre ajudam a conservar; bagaço de limão deixa amargo.',
      'Divida em 2 ou 3 potes de vidro pequenos e cubra cada um com uma fina camada de óleo. Use um de cada vez e deixe os outros fechados no fundo da geladeira. Dura de 4 a 6 semanas.',
      'Se aparecer uma camada clara por cima, é o óleo separando: mexa com colher limpa. Amarelou rápido? Os potes estão sendo abertos demais.'),
    passos('Cubos de legumes para dar sabor',
      'Use cenoura, salsão e a parte verde do alho-poró (funcho também combina, principalmente com peixe). Não gosta de salsão? Deixe de fora.',
      'Lave, corte em pedaços e processe até virar uma pasta. Tempere com um pouco de sal e pimenta e, se quiser, talos de salsinha, tomilho ou alecrim.',
      'Congele em forma com tampa. Um ou dois cubos substituem o caldo em tablete no arroz, no feijão, em sopas e molhos, sem realçador de sabor. Duram 3 meses.'),
    dicas('Outros que valem a pena',
      'Extrato de tomate que sobrou: em cubos de uma colher de sopa, direto no refogado.',
      'Talos e aparas limpos (de brócolis, couve-flor, salsinha, cenoura) também viram cubos de sabor em vez de ir para o lixo.',
      'Leite que vai ser usado cozido (molho branco, purê): congele em saquinhos de uma receita. O molho branco pronto não congela bem, o leite sim.',
      'Na panela, os cubos entram com ela ainda fria, junto com o óleo. Eles derretem enquanto a panela esquenta e não espirram.')
  ],[estoque],['unidades','potes','graos']),
  guia('branquear',frio,'Branqueamento de legumes','Tempos de fervura para cenoura, brócolis, vagem e outros.',[
    passos('Como preservar a cor e a textura',
      'Lave, corte em pedaços uniformes e separe por tipo. Prepare uma tigela com água potável e gelo.',
      'Mergulhe pequenas quantidades em bastante água fervente. Comece a contar assim que a água voltar a ferver.',
      'No fim do tempo indicado, transfira imediatamente para a água gelada. Resfrie por aproximadamente o mesmo tempo, até esfriar por completo.',
      'Escorra, seque, porcione e congele. Termine o cozimento ao preparar a refeição.'),
    tabela('Tempos na água fervente',['Cenoura em cubos ou rodelas','2 min'],['Brócolis em floretes de cerca de 4 cm','3 min'],['Couve-flor em floretes de cerca de 2,5 cm','3 min'],['Vagem','3 min'],['Ervilha fresca debulhada','1 min e 30 s'],['Pimentão em tiras','2 min']),
    dicas('Por que fazer isso?', 'O calor reduz a ação das enzimas que alteram cor, sabor e textura. O tempo varia com o corte. Para o preparo a vapor, consulte a tabela específica.'),
    tabela('Para a geladeira da semana (tempos curtos)',
      ['Espinafre, ervilha-torta e vagem fina','30 s'],['Vagem grossa e brócolis em floretes pequenos','30 s a 1 min'],['Brócolis em floretes grandes e couve-flor pequena','1 min'],['Couve-flor em floretes grandes e cenoura','1 a 2 min'],['Abóbora em cubos','2 a 3 min']),
    dicas('Legumes prontos para a semana',
      'Para comer nos próximos 5 a 7 dias, o legume não precisa do tempo de freezer: um mergulho rápido já basta. Ponha uma colher de sopa de sal por litro na água, que ajuda a manter o verde vivo.',
      'O choque precisa ser em água com gelo de verdade. Água da torneira não para o cozimento e o legume amolece.',
      'Escorra muito bem antes de guardar. Pote úmido é o que mais estraga legume na geladeira.',
      'Nas primeiras vezes, use o cronômetro. Passou do tempo, virou legume cozido.',
      'Quiabo sem baba: corte em rodelas, cubra com bastante sal numa peneira, espere uns 30 minutos, lave bem e só então branqueie por 1 minuto.',
      'Abóbora com casca dura: 2 a 3 minutos em água quente (ou no micro-ondas dentro de um saco fechado) amolecem a casca e evitam que a faca escorregue.')
  ],[branq],['unidades','folhas']),
  guia('descongelar',frio,'Descongelar e reaquecer','Da geladeira à mesa, com ou sem micro-ondas.',[
    dicas('Escolha o método',
      'Com antecedência, coloque o alimento em um recipiente fechado na geladeira. Peças grandes podem precisar de mais de uma noite. Deixe carnes cruas embaixo, com bandeja para conter vazamentos.',
      'Se usar a função descongelar do micro-ondas, transfira para um recipiente compatível e cozinhe ou reaqueça imediatamente.',
      'Evite a bancada e a água quente. Descongele apenas o necessário. Se descongelar carne crua para preparar uma refeição, cozinhe completamente antes de congelar a nova preparação.'),
    passos('Reaqueça por igual',
      'Na panela, junte um pouco de água aos grãos se estiverem secos. No micro-ondas, cubra com tampa apropriada com saída de vapor.',
      'Mexa ou gire a comida durante o aquecimento. Verifique com termômetro se as sobras atingiram pelo menos 74 °C em vários pontos, inclusive no centro.',
      'Sirva a porção aquecida. Finalize com folhas, ervas e itens crocantes.'),
    tabela('Como reaquecer cada coisa',
      ['Arroz','Borrife um pouco de água antes. Micro-ondas em ciclos curtos, mexendo, ou frigideira com um fio de azeite e alho.'],
      ['Feijão e outras leguminosas','Esquente junto com o caldo em que congelou, em fogo baixo, até ferver.'],
      ['Ensopados e carne de panela','Descongele na geladeira na véspera e aqueça em panela tampada, fogo médio-baixo, uns 10 minutos. Creme de leite entra agora.'],
      ['Carne assada ou grelhada','Sozinha costuma ressecar. Fica melhor desfiada ou picada num molho, num recheio ou num picadinho.'],
      ['Sopas','Direto do freezer para a panela, em fogo baixo, mexendo de vez em quando.'],
      ['Pão fatiado','Um borrifo de água na fatia antes da torradeira ou do forno devolve a maciez.'],
      ['Polpa e fruta congelada','Direto no liquidificador, no lugar do gelo.'],
      ['Cubos de tempero','Direto na panela ainda fria: derretem enquanto ela esquenta, sem espirrar.']),
    dicas('O que pode ir direto do freezer para o fogo',
      'Cubos de tempero, couve picada, legumes em pedaços pequenos e empanados (se descongelarem antes, a casquinha solta).',
      'Carne para grelhar, peças inteiras, arroz e feijão em pote precisam descongelar na geladeira antes.',
      'Refratário de vidro: nunca do freezer para o forno já quente. Coloque no forno desligado e ligue depois, para aquecerem juntos.'),
    dicas('Descongelou, comeu',
      'Não volte para o freezer o que já descongelou. Cada vez forma mais cristais, piora a textura e expõe a comida a mais tempo em temperatura de risco.',
      'A exceção é carne crua descongelada na geladeira que virou outro prato cozido (frango que virou estrogonofe, por exemplo): esse prato novo pode ser congelado.')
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
      'Conserve o molho em outro pote e tempere só ao servir. Mantenha castanhas e sementes secas até a montagem.',
      'Folha que chegou meio murcha da feira se recupera com alguns minutos em água bem fria antes de higienizar.'),
    dicas('Ervas, cogumelos e o que não se lava igual',
      'Salsinha, cebolinha e coentro: higienize o maço, seque muito bem e pique com faca afiada (faca cega amassa e escurece). Guarde em pote pequeno com papel-toalha no fundo. Duram de 5 a 7 dias e não compensam ir ao freezer.',
      'Cogumelo é uma esponja: não deixe de molho. Limpe com pano ou escovinha levemente úmidos, corte e guarde em pote fechado (4 a 5 dias).',
      'Higienize o que vai ser comido cru: folhas, tomate, pepino, ervas, pimentão cru. Brócolis, vagem, abóbora e o que vai ser cozido só precisam de lavagem.',
      'Se usar água sanitária, ela precisa ser a comum, sem perfume, e com indicação para alimentos no rótulo.')
  ],[higiene],['saladas','materiais']),
  guia('marinadas',guarda,'Carnes: tempero, salmoura e porções','Marinar com segurança, deixar suculento e congelar por porção.',[
    passos('Organize uma porção de cada vez',
      'Prepare o tempero em recipiente limpo. Se quiser usá-lo como molho, reserve uma parte antes de tocar na carne crua.',
      'Coloque a carne com o tempero em um pote ou saco próprio para alimentos e feche. Identifique como crua, com o corte, o tempero e a data.',
      'Marine sempre na geladeira. Para frango cru, respeite o prazo total de 1 a 2 dias sob refrigeração. Adicionar tempero não reinicia o prazo. Se for usar depois, congele logo.',
      'Descongele na geladeira, descarte a marinada que tocou na carne crua e use utensílios limpos para servir. Cozinhe o frango até atingir 74 °C na parte mais espessa, longe do osso.'),
    dicas('Para variar o sabor','Divida o frango em duas porções. Tempere uma com limão e alecrim e a outra com páprica e alho.'),
    passos('Frango e porco suculentos: salmoura',
      'Dissolva bem 1 colher de sopa de sal grosso em 1 litro de água (só o suficiente para cobrir a carne).',
      'Mergulhe filés altos de frango, coxas, sobrecoxas ou lombo e deixe na geladeira de 6 a 12 horas (peças grandes até 18). Não passe de 24 horas.',
      'Escorra, seque e use ou porcione para o freezer. Como a carne já está salgada por dentro, tempere a refeição com menos sal.',
      'Não vale para carne vermelha (ela fica esbranquiçada), para tirinhas e cubinhos nem para filé fino de peixe, que desmancha.'),
    dicas('Carne vermelha: sal antes',
      'Para assar ou grelhar peças de carne vermelha, salgue por fora (cerca de 15 g de sal por quilo), embrulhe em filme e deixe na geladeira de 12 a 24 horas. O sal entra na carne e ela fica mais macia e temperada. Não precisa lavar depois.',
      'Tire da geladeira uns 15 minutos antes do forno.'),
    dicas('Sobre marinadas longas',
      'Ervas, alho e vinho dão sabor mais na superfície do que por dentro. Limão e vinagre por muitas horas deixam a carne com textura de papel, em vez de macia. Use o ácido e as ervas perto do preparo ou no molho final.',
      'Para congelar já temperado, use tempero leve (pouco sal, ervas, alho). Nada de marinada ácida ou muito salgada antes do freezer.'),
    dicas('Porcione antes de congelar',
      'Embrulhe cada porção de carne crua (o peso de uma refeição) em filme, com duas voltas bem justas. Assim você descongela só o que vai usar.',
      'Pacotes achatados empilham, ocupam menos espaço que potes e descongelam mais rápido.',
      'Rende bem comprar a peça inteira (filé-mignon, peito de frango em quantidade) e porcionar em casa, e já usar uma parte de cada jeito: metade para grelhar, metade em tiras para estrogonofe.',
      'Peixe: seque muito bem antes de embalar. Tilápia e pescada ficam boas grelhadas; peixes de carne firme seguram melhor ensopados.')
  ],[frango,estoque,temp],['descongelar','potes','finalizar']),
  guia('metodo',pratica,'Cozinhar uma vez, comer a semana toda','Como organizar a cozinha para cada refeição sair em 15 minutos.',[
    dicas('A ideia',
      'Restaurante não começa um prato do zero quando o pedido chega: tudo já está picado, temperado e porcionado, e na hora só se finaliza. Em casa funciona igual, e é mais fácil, porque você já sabe quantas refeições vai ter na semana.',
      'Não é marmita pronta para todos os dias: é ter as partes da refeição encaminhadas e combinar na hora. Assim dá para variar sem cozinhar todo dia.'),
    tabela('O que deixar pronto, e onde',
      ['Temperos-base (freezer, até 3 meses)','Cebola em cubos, cubos de legumes, pasta de alho na geladeira. Feitos uma vez por mês.'],
      ['Básicos que rendem (freezer ou geladeira)','Arroz, feijão, molho de tomate, carnes porcionadas e um ensopado. Cozinhar em quantidade custa quase o mesmo tempo que cozinhar pouco.'],
      ['Geladeira da semana (5 a 7 dias)','Folhas e ervas higienizadas, legumes branqueados, tomate e pepino cortados, cenoura ralada. Repostos toda semana.']),
    passos('Monte a semana com poucos ingredientes',
      'Escolha 3 proteínas, 3 carboidratos e 3 legumes. Combinando, saem muitos pratos diferentes, e a lista de compras cabe em uma ida ao mercado.',
      'Comece pela proteína: é ela que decide se o prato vai ser grelhado, assado ou de panela.',
      'Use o mesmo ingrediente de dois jeitos: metade do frango grelhado, metade em estrogonofe. A semana fica variada sem dobrar o trabalho.',
      'Folhas, salada e feijão ficam fora dessa conta: estão sempre disponíveis, em qualquer refeição.',
      'Faça a lista de compras depois de decidir os pratos, não antes. E não vá ao mercado com fome.'),
    dicas('Reponha aos poucos',
      'Não precisa de um domingo inteiro toda semana. Quando um item estiver acabando, faça mais dele aproveitando que já está cozinhando: se o arroz acabou, na próxima vez faça um quilo em vez de uma xícara.',
      'Para começar do zero, separe algumas tardes: uma para os temperos-base, uma para a geladeira da semana, uma para grãos e molho e uma para as carnes.',
      'As duas primeiras semanas dão mais trabalho. Depois, o tempo na cozinha cai bastante.'),
    dicas('Ordem que poupa tempo no dia do preparo',
      'Ponha água para ferver antes de qualquer coisa: ela vai ser usada para branquear e para os grãos.',
      'Primeiro as tarefas sujas (descascar, lavar, picar, limpar carne), depois as limpas (cozinhar, montar). Assim a tábua é lavada uma vez só.',
      'Legumes antes das carnes, ou em tábuas diferentes, para não levar resíduo de carne crua para o que vai ser comido cru.',
      'Só acenda o fogo depois que tudo estiver cortado. Picar enquanto a cebola queima é o que deixa a cozinha caótica.',
      'Enquanto algo assa no forno, adiante outra coisa: branqueie os legumes, monte a salmoura da carne, porcione os grãos.'),
    dicas('Cortar com segurança',
      'Tábua que escorrega é a maior causa de corte: ponha um pano úmido ou papel-toalha molhado embaixo.',
      'Faça sempre uma face plana antes de cortar (corte uma ponta ou divida ao meio) para o legume não rolar.',
      'Mão que segura em garra, com as pontas dos dedos para dentro. Pedaços do mesmo tamanho cozinham por igual.',
      'Cebola para a panela: corte atravessando os veios (solta mais água e refoga melhor). Para salada: no sentido dos veios (fica mais crocante).')
  ],[resfriar],['temperos','graos','finalizar','marmitas']),
  guia('graos',pratica,'Arroz, feijão e grãos em quantidade','O mesmo tempo de panela rende a semana toda.',[
    dicas('Regras que valem para todos',
      'Cozinhe em volume: um quilo de arroz leva o mesmo tempo que uma xícara.',
      'Tire um pouco antes do ponto. Ao reaquecer, o grão termina de cozinhar e não empapa.',
      'Espalhe numa travessa larga e deixe o vapor sair por 5 a 10 minutos antes de porcionar. Na panela quente ele continua cozinhando.',
      'Porções de uma ou duas refeições. Reaquecer várias vezes o mesmo pote estraga o grão.',
      'Use água já fervendo: o tempo fica previsível e o ponto não erra.'),
    passos('Arroz soltinho em quantidade',
      'Panela larga ainda fria, um fio de óleo, pasta de alho e cubos de cebola. Ligue o fogo e deixe derreter.',
      'Junte o arroz seco e mexa por cerca de um minuto, até os grãos ficarem envolvidos na gordura.',
      'Água fervente na proporção de 2 para 1, sal e, se quiser, cubos de legumes. Mexa uma vez só, tampe e deixe em fogo mínimo por 15 a 20 minutos.',
      'Dura 2 a 3 dias na geladeira e 1 a 2 meses no freezer.'),
    passos('Feijão',
      'Deixe de molho de 8 a 24 horas, trocando a água pelo menos uma vez. Isso diminui os gases e ajuda a absorver os minerais. Passou de 24 horas, começa a fermentar.',
      'Na pressão: refogue a base com a panela fria, junte o feijão escorrido, louro, sal e água quente cerca de um dedo acima. Conte 10 a 15 minutos em fogo baixo depois que pegar pressão.',
      'Para um caldo cremoso, bata uma concha de feijão com caldo e devolva à panela.',
      'Congele sempre com o caldo, em potes cheios até 90%. Dura 2 a 3 meses.'),
    dicas('Outros grãos',
      'Lentilha não precisa de molho: cozinha em 20 a 25 minutos com 3 partes de água. É a saída para a semana em que você esqueceu o feijão de molho.',
      'Grão-de-bico: molho de 12 a 24 horas e cozimento só com sal e louro. Assim serve tanto para salada quanto para ensopado. Guarde a água do cozimento para homus ou sopa.',
      'Quinoa: lave esfregando em água corrente para tirar o amargor e cozinhe com 2 partes de água por 15 a 20 minutos. Diferente do arroz, pode ser resfriada em água fria.',
      'Macarrão comum fica melhor feito na hora (10 minutos). Com molho e carne já prontos, o prato sai em 15. Lasanha e massas recheadas, com molho, congelam bem.')
  ],[estoque],['temperos','descongelar','metodo']),
  guia('finalizar',pratica,'Do freezer ao prato em 15 minutos','Grelhar, assar ou fazer de panela: as três formas de terminar qualquer refeição.',[
    dicas('Três jeitos de terminar a refeição',
      'Grelhar: frigideira bem quente e pouca gordura. É o mais rápido.',
      'Assar: forno ou air fryer. Você prepara em 15 minutos e o forno faz o resto sozinho.',
      'De panela (ensopado): carne com pouco líquido formando molho. Rende várias refeições e congela muito bem.'),
    passos('Grelhado em uma panela só',
      'Na véspera, passe a porção de carne do freezer para a geladeira. Seque com papel-toalha antes de usar.',
      'Aqueça a frigideira vazia em fogo alto por 2 a 3 minutos. Só então um fio de óleo e a carne, com sal e pimenta.',
      'Não mexa: deixe 1 a 2 minutos até dourar bem e vire uma vez só. Se não couber tudo, faça em duas levas: panela cheia esfria e a carne cozinha na própria água.',
      'Tire a carne para descansar num prato. Na mesma panela, uma colher de pasta de alho, os legumes branqueados e depois o arroz com um pouco de água. Em 3 a 4 minutos está tudo quente e com o sabor da carne.',
      'Ervas secas e especiarias em pó entram no fim, com o fogo mais baixo: no fogo alto elas queimam e amargam.'),
    passos('Assado no forno ou na air fryer',
      'Ligue o forno no máximo enquanto monta a assadeira. A air fryer aquece em 5 a 10 minutos; o forno a gás, em 15 a 20.',
      'Comece na temperatura máxima por 15 a 25 minutos para dourar por fora. Depois, sem abrir a porta, baixe para 180 a 200 °C (170 a 180 °C na air fryer) e deixe mais 20 a 30 minutos.',
      'Se puder, use uma grade: com a carne suspensa, o ar circula por baixo e ela não cozinha no próprio caldo. Legumes crus e duros (batata, abóbora) vão embaixo desde o início; os já branqueados entram nos últimos 20 minutos.',
      'Não cubra com papel-alumínio: ele prende o vapor e a carne não doura. Só vale em cortes duros e longos (costela, pernil), depois da primeira hora e com o forno mais baixo.',
      'Air fryer usa um pouco menos de tempo e de 10 a 20 °C a menos que o forno comum.'),
    passos('Ensopado que rende',
      'Doure a carne em pequenas levas, em panela bem quente, e reserve. O fundo dourado que fica na panela é o que vai dar sabor ao molho.',
      'Sobre esse fundo, refogue os cubos de cebola, a pasta de alho e os cubos de legumes. Depois os temperos em pó, por um minuto.',
      'Volte a carne e coloque pouco líquido quente: até a metade da altura da carne. Com muito líquido vira sopa e o tempero se perde.',
      'Carne dura (acém, músculo, costela) vai na pressão por 25 a 45 minutos. Carne macia (frango em cubos, tiras de filé, peixe) cozinha em panela aberta por 15 a 25 minutos.',
      'Faça três ou quatro refeições de uma vez: custa uns 10 minutos a mais. Uma vai para a mesa, o resto para potes no freezer.'),
    dicas('Um dia típico',
      'Frango grelhado com arroz, brócolis e salada: frango na frigideira (10 min), arroz e brócolis aquecidos na mesma panela (4 min), salada já higienizada na geladeira (2 min).',
      'Sobrou carne assada? Desfie ou pique num molho em vez de reaquecer sozinha.')
  ],[temp],['marinadas','graos','descongelar','airfryer']),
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
  ],[resfriar,bolsa],['metodo','congelar','prazos','materiais']),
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
