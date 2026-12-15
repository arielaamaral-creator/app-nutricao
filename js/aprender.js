// Guias educativos do app (texto próprio, orientações gerais de segurança dos alimentos e organização).
// Cada guia tem blocos: { t: título, passos: [...] } (lista numerada), { t, dicas: [...] } ou { t, tabela: [[a, b], ...] }.

export const APRENDER = [
  {
    id: 'congelar', emoji: '🧊', nome: 'Congelar comida do jeito certo',
    intro: 'Congelar bem é o que faz a marmita sair gostosa e segura. O segredo é esfriar rápido, tirar o ar e anotar a data.',
    blocos: [
      { t: 'Passo a passo', passos: [
        'Cozinhe um pouco menos do que o normal (legumes e massas firmes, "al dente"). Eles terminam de cozinhar quando você esquenta.',
        'Esfrie rápido: espalhe a comida numa assadeira ou divida em potes rasos. Em até 2 horas ela deve ir para a geladeira ou o freezer. Não deixe esfriando na pia a tarde toda.',
        'Para esfriar ainda mais rápido, coloque o pote destampado dentro de uma bacia com água e gelo por alguns minutos.',
        'Porcione já na quantidade de uma refeição. Assim você descongela só o que vai comer.',
        'Tire o máximo de ar: encha bem o pote ou aperte o saco antes de fechar. Ar é o que causa a "queimadura de freezer" (manchas secas e sabor de geladeira).',
        'Deixe um dedinho de espaço em potes com caldo ou molho: o líquido aumenta ao congelar.',
        'Etiquete com o nome da comida e a data. Parece bobagem, mas em 3 semanas tudo fica igual no freezer.',
        'Congele deitado e achatado (sacos) para empilhar depois e descongelar mais rápido.',
      ] },
      { t: 'O que congela bem', dicas: [
        'Feijão, lentilha e grão-de-bico cozidos, caldos e sopas.',
        'Carnes cozidas, desfiadas, moídas ou em molho (frango desfiado, carne moída, almôndegas, strogonoff sem creme).',
        'Arroz (fica melhor se esquentar com um pouquinho de água), purês, escondidinhos, panquecas e massas de bolo e pão.',
        'Legumes branqueados: brócolis, couve-flor, vagem, cenoura (veja como branquear abaixo).',
        'Frutas maduras em pedaços para vitamina e "sorvete" (banana, morango, manga, açaí).',
      ] },
      { t: 'O que não congela bem', dicas: [
        'Folhas cruas (alface, rúcula), pepino, tomate cru e saladas: ficam murchos e aguados.',
        'Batata inteira cozida: fica granulada. Em purê vai bem.',
        'Ovo cozido inteiro: a clara fica borrachuda.',
        'Molhos com creme de leite, maionese ou iogurte podem talhar. Prefira acrescentar na hora de servir.',
        'Frituras e empanados perdem a crocância (se congelar, esquente no forno ou na air fryer, não no micro-ondas).',
      ] },
      { t: 'Branquear legumes (para congelar crus e firmes)', passos: [
        'Corte os legumes no tamanho em que vai usar.',
        'Mergulhe em água fervendo por 1 a 3 minutos (folhas e vagem menos, cenoura e brócolis mais).',
        'Passe na hora para uma bacia com água e gelo, para parar o cozimento.',
        'Escorra e seque bem num pano limpo.',
        'Espalhe numa assadeira, leve ao freezer por 1 hora e só depois coloque no saco. Assim os pedaços não grudam.',
      ] },
      { t: 'Descongelar com segurança', dicas: [
        'O melhor jeito: passe do freezer para a geladeira na noite anterior.',
        'Com pressa: micro-ondas na função descongelar, ou o saco bem fechado dentro de água fria (troque a água a cada 30 minutos).',
        'Nunca descongele em cima da pia, em temperatura ambiente.',
        'Depois de descongelado, consuma em até 24 horas e não congele de novo, a não ser que você cozinhe antes.',
        'Esquente até ferver ou soltar bastante vapor por inteiro, mexendo na metade do tempo.',
      ] },
    ],
  },
  {
    id: 'prazos', emoji: '📅', nome: 'Quanto tempo dura cada coisa',
    intro: 'Prazos aproximados para comida feita em casa e bem guardada. Na dúvida, cheiro ou aparência estranhos: jogue fora.',
    blocos: [
      { t: 'Na geladeira (até 5 °C)', tabela: [
        ['Comida cozida (arroz, feijão, carnes, legumes)', '3 a 4 dias'],
        ['Frango, carne ou peixe crus', '1 a 2 dias (carne moída e peixe: 1 dia)'],
        ['Ovos cozidos', 'até 7 dias, com casca'],
        ['Folhas lavadas e bem secas', '3 a 5 dias, em pote com papel-toalha'],
        ['Frutas cortadas', '2 a 3 dias'],
        ['Molhos caseiros e caldos', '3 a 4 dias'],
      ] },
      { t: 'No freezer (−18 °C)', tabela: [
        ['Refeições prontas, sopas e caldos', '2 a 3 meses'],
        ['Feijão e leguminosas cozidas', 'até 3 meses'],
        ['Carnes cruas em pedaços', '4 a 6 meses'],
        ['Carne moída e frango cru', '3 a 4 meses'],
        ['Legumes branqueados', '8 a 12 meses'],
        ['Frutas em pedaços', '6 a 8 meses'],
        ['Pães, bolos e massas', '2 a 3 meses'],
      ] },
      { t: 'Para a geladeira ajudar', dicas: [
        'Não lote: o ar frio precisa circular.',
        'Comida pronta nas prateleiras de cima, carne crua embaixo (num pote, para não pingar em nada).',
        'A porta é a parte mais quente: use para água, temperos e molhos industrializados, não para leite e ovos.',
        'Freezer cheio (mas não abarrotado) gasta menos e mantém a temperatura melhor.',
      ] },
    ],
  },
  {
    id: 'potes', emoji: '🫙', nome: 'Potes e equipamentos que valem a pena',
    intro: 'Não precisa comprar tudo. Comece pelos três primeiros e vá completando conforme a rotina pedir.',
    blocos: [
      { t: 'O básico', dicas: [
        'Potes de vidro com tampa que veda (tipo hermético): vão do freezer ao micro-ondas (sem a tampa), não pegam cheiro nem mancham. Tamanhos de 500 a 700 ml servem para uma refeição.',
        'Sacos de congelamento com fecho tipo zip: ocupam pouco espaço e congelam achatados. Ótimos para feijão, caldos, carne moída e frutas.',
        'Etiquetas ou fita crepe e uma caneta permanente, para nome e data.',
      ] },
      { t: 'Ajudam bastante', dicas: [
        'Forminhas de silicone (de gelo grande ou de muffin): congelam porções de caldo, molho de tomate, feijão ou papinha. Depois de duras, vão para um saco.',
        'Potes de plástico livres de BPA com divisórias, para marmita de levar (bom para quem não quer peso de vidro na bolsa).',
        'Assadeiras grandes, para esfriar rápido e para congelar pedaços soltos antes de ensacar.',
        'Cestos ou caixas organizadoras para o freezer: um para carnes, um para refeições prontas, um para frutas.',
        'Bolsa térmica com gelo reutilizável, se você leva marmita.',
      ] },
      { t: 'Opcionais', dicas: [
        'Seladora a vácuo: faz a comida durar mais no freezer e evita queimadura de freezer. Vale para quem congela muita carne.',
        'Balança de cozinha: ajuda a porcionar igual ao plano.',
        'Panela de pressão elétrica ou air fryer: adiantam o dia de preparo.',
      ] },
      { t: 'Cuidados', dicas: [
        'Vidro comum (não temperado) pode trincar com mudança brusca de temperatura: não leve do freezer direto ao forno quente.',
        'Plástico riscado, manchado ou deformado: hora de trocar.',
        'Não esquente comida no micro-ondas em pote de plástico que não diga que pode.',
      ] },
    ],
  },
  {
    id: 'marmitas', emoji: '🍱', nome: 'Montar as marmitas da semana',
    intro: 'Um dia de preparo (2 a 3 horas) resolve a semana. A ideia é cozinhar "por partes" e montar combinações diferentes.',
    blocos: [
      { t: 'Passo a passo do dia de preparo', passos: [
        'Escolha no app as refeições da semana (Plano) e gere a lista de compras (Compras).',
        'Comece pelo que demora mais: feijão na pressão e carnes no forno ao mesmo tempo.',
        'Enquanto isso, lave e corte os legumes. Asse uma parte, branqueie outra.',
        'Faça 1 ou 2 bases de carboidrato (arroz, batata-doce, macarrão).',
        'Prepare 1 ou 2 molhos ou temperos diferentes para variar o sabor ao longo da semana.',
        'Esfrie tudo rápido (veja "Congelar comida do jeito certo").',
        'Monte as marmitas: proteína, carboidrato e legumes, cada um numa parte do pote.',
        'Separe o que você vai comer em até 3 dias para a geladeira. O resto vai para o freezer.',
      ] },
      { t: 'Para não enjoar', dicas: [
        'Mesma proteína, temperos diferentes: frango com limão e ervas, frango com páprica, frango com molho de tomate.',
        'Troque a base de carboidrato a cada 2 dias.',
        'Deixe folhas e itens crus para montar na hora (uma saladinha muda a marmita).',
      ] },
      { t: 'Higiene das frutas, verduras e legumes', passos: [
        'Lave em água corrente para tirar a terra.',
        'Deixe de molho por 10 a 15 minutos em água com produto sanitizante próprio para alimentos (ou água sanitária sem perfume indicada para alimentos, na diluição do rótulo, geralmente 1 colher de sopa para 1 litro).',
        'Enxágue em água corrente.',
        'Seque bem antes de guardar.',
      ] },
    ],
  },
];
