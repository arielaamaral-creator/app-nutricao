// Bebidas, água e guia para comer fora.

// Valores aproximados por dose comum.
export const DRINKS = [
  { id: 'cerveja', nome: 'Cerveja (lata 350 ml)', kcal: 150, p: 1.6, c: 12.6, f: 0 },
  { id: 'chope', nome: 'Chope (300 ml)', kcal: 130, p: 1.4, c: 10.8, f: 0 },
  { id: 'vinho', nome: 'Vinho (taça 150 ml)', kcal: 125, p: 0.1, c: 4, f: 0 },
  { id: 'espumante', nome: 'Espumante (taça 150 ml)', kcal: 110, p: 0.3, c: 2.5, f: 0 },
  { id: 'destilado', nome: 'Destilado (dose 50 ml)', kcal: 110, p: 0, c: 0, f: 0 },
  { id: 'caipirinha', nome: 'Caipirinha (copo 250 ml)', kcal: 250, p: 0.2, c: 30, f: 0 },
  { id: 'gin', nome: 'Gin tônica (copo 300 ml)', kcal: 170, p: 0, c: 16, f: 0 },
  { id: 'refri', nome: 'Refrigerante comum (lata)', kcal: 140, p: 0, c: 35, f: 0 },
  { id: 'suco', nome: 'Suco de fruta (copo 300 ml)', kcal: 140, p: 1.5, c: 33, f: 0.3 },
];

// 35 ml por kg, arredondado para 250 ml, entre 1,5 e 4 litros.
// Meta de água: 35 ml por kg do peso atual (arredondado de 50 em 50 ml), entre 1,5 e 4 litros.
export const ML_POR_KG = 35;
export function waterGoal(weightKg) {
  if (!weightKg) return 2000;
  const ml = Math.round((weightKg * ML_POR_KG) / 50) * 50;
  return Math.min(4000, Math.max(1500, ml));
}

export const GUIDE = [
  {
    id: 'bar', emoji: '🍻', nome: 'Bar ou happy hour',
    dicas: [
      'Coma uma refeição com proteína antes de sair. Chegar com fome é o que mais faz exagerar.',
      'Intercale cada bebida com um copo de água. Ajuda na ressaca e no total da noite.',
      'Destilado com água com gás, limão ou refrigerante zero tem bem menos calorias que drinks doces.',
      'Para petiscar, prefira espetinhos, carne de sol, frango grelhado, ceviche ou queijo coalho. Deixe frituras para dividir.',
      'Combine antes quantas doses você vai tomar e lance aqui no app.',
    ],
  },
  {
    id: 'churrasco', emoji: '🥩', nome: 'Churrasco',
    dicas: [
      'Monte o prato com salada e vinagrete primeiro, depois a carne.',
      'Cortes magros: maminha, alcatra, patinho, fraldinha sem a capa de gordura, peito de frango. Picanha e linguiça com moderação.',
      'Escolha um acompanhamento de carboidrato só (arroz, mandioca, farofa ou pão de alho), não todos.',
      'Pão de alho e queijo coalho somam rápido. Um de cada já é bastante.',
    ],
  },
  {
    id: 'restaurante', emoji: '🍽️', nome: 'Restaurante',
    dicas: [
      'Peça grelhados, assados ou cozidos. Molhos cremosos e empanados dobram as calorias.',
      'Peça o molho à parte e use metade.',
      'Japonês: sashimi, temaki sem cream cheese e sunomono. Hot roll e tempurá são fritos.',
      'Italiano: massa ao sugo ou com frutos do mar, porção de entrada se for dividir sobremesa.',
      'Self-service: metade do prato com salada e legumes, um quarto proteína, um quarto carboidrato.',
    ],
  },
  {
    id: 'delivery', emoji: '🛵', nome: 'Delivery',
    dicas: [
      'Poke, comida árabe grelhada (kafta, frango, tabule, homus) e marmitas fitness costumam encaixar melhor.',
      'Hambúrguer: sem maionese extra, troque a batata frita por salada ou divida a porção.',
      'Pizza: 2 fatias com salada antes. Massa fina e sabores com menos queijo (marguerita, frango) pesam menos.',
      'Peça porção individual. O que sobra na embalagem acaba sendo comido.',
    ],
  },
  {
    id: 'festa', emoji: '🎉', nome: 'Festa ou confraternização',
    dicas: [
      'Mantenha as refeições do dia leves e com proteína. Não pule tudo para "guardar" calorias.',
      'Escolha o que você realmente gosta e coma devagar, em vez de provar de tudo.',
      'Na ceia: carnes assadas, saladas e frutas primeiro; farofa, maionese e doces em porções pequenas.',
      'No dia seguinte, volte ao cardápio normal. Um dia não estraga a semana.',
    ],
  },
  {
    id: 'cafeteria', emoji: '☕', nome: 'Cafeteria ou brunch',
    dicas: [
      'Café coado, espresso ou cappuccino sem açúcar. Bebidas com chantilly e calda passam de 300 kcal.',
      'Ovos (mexidos, omelete, pochê), pão integral e frutas são boas escolhas.',
      'Doces de vitrine (croissant, bolo, cookie) costumam ter entre 300 e 500 kcal. Se quiser, divida.',
    ],
  },
  {
    id: 'acai', emoji: '🫐', nome: 'Açaí e tapioca',
    dicas: [
      'Açaí: peça o tamanho pequeno, sem xarope de guaraná se tiver a opção, com fruta e um pouco de granola.',
      'Leite em pó, leite condensado e paçoca somam muito. Escolha um.',
      'Tapioca: recheios com proteína (frango, ovo, queijo branco) e pouca manteiga.',
    ],
  },
  {
    id: 'doce', emoji: '🍫', nome: 'Vontade de doce',
    dicas: [
      'Coma depois de uma refeição, não no lugar dela. A vontade diminui de barriga cheia.',
      'Porção pequena e definida: 2 quadradinhos de chocolate 70%, uma bola de sorvete, um brigadeiro.',
      'Opções leves: fruta com canela, iogurte com mel, gelatina, picolé de fruta.',
      'Se a vontade é frequente, vale olhar se você está comendo pouco ou dormindo mal.',
    ],
  },
  {
    id: 'viagem', emoji: '✈️', nome: 'Viagem ou aeroporto',
    dicas: [
      'Leve lanches: fruta, castanhas, barrinha de proteína, sanduíche natural.',
      'No aeroporto, sanduíches naturais, saladas e iogurtes são as escolhas mais fáceis.',
      'Beba água durante o voo. A cabine desidrata e confunde sede com fome.',
      'Em férias, mire em manter proteína e caminhar bastante, não em seguir o cardápio à risca.',
    ],
  },
];
