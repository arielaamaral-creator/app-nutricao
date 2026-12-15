// Guia da avaliação corporal: o que é cada medida, o que comprar e o que cada nível destrava.

export const NIVEIS = [
  { emoji: '⚖️', nome: 'Só a balança', destrava: 'Metas de calorias e proteína pelo peso. O plano se ajusta pelo ritmo do peso nos check-ins.' },
  { emoji: '📏', nome: 'Balança + fita métrica', destrava: 'Estimativa do % de gordura (método da Marinha), relação cintura-quadril e risco de saúde, e a evolução das medidas no boneco 3D. Mostra que você está afinando mesmo quando a balança empaca.' },
  { emoji: '🤏', nome: 'Balança + fita + adipômetro', destrava: '% de gordura mais preciso e quanto é massa magra. Assim o app sabe se você está perdendo gordura ou músculo e ajusta calorias e proteína para proteger a massa magra.' },
];

export const COMPRAS = [
  { emoji: '⚖️', nome: 'Balança digital', preco: 'R$ 40 a 100', dica: 'Qualquer balança digital de banheiro serve. A de bioimpedância é opcional: o % de gordura dela varia muito com a hidratação, então use só o peso.' },
  { emoji: '📏', nome: 'Fita métrica flexível', preco: 'R$ 5 a 15', dica: 'Aquela de costureira. Prefira uma que não estique (de fibra de vidro). Existe uma com trava, que facilita medir sozinha.' },
  { emoji: '🤏', nome: 'Adipômetro (plicômetro)', preco: 'R$ 30 a 60 (plástico) · R$ 300+ (clínico)', dica: 'O de plástico funciona bem para acompanhar a sua evolução, desde que seja sempre o mesmo aparelho. As dobras das costas e do braço ficam mais fáceis com ajuda de alguém.' },
];

export const DOBRAS_O_QUE = {
  intro: 'Dobra cutânea é a espessura da gordura que fica logo abaixo da pele. Com o adipômetro você "belisca" a pele em pontos certos do corpo. A soma das dobras entra numa fórmula (Jackson-Pollock) que calcula o seu % de gordura e, com o peso, quanto é massa magra (músculos, ossos, órgãos e água).',
  itens: {
    peitoral: 'Gordura do peito. Entra no protocolo de 7 dobras e no de 3 dobras para homens.',
    axilar: 'Lateral do tronco, na altura do peito. Mostra a gordura da lateral.',
    triceps: 'Parte de trás do braço. É onde aparece o famoso "tchauzinho".',
    subescapular: 'Nas costas, logo abaixo da escápula. Mostra a gordura das costas.',
    abdominal: 'Ao lado do umbigo. É a gordura da barriga, a que mais muda com a dieta.',
    suprailiaca: 'Acima do osso do quadril, na lateral. É o "pneuzinho".',
    coxa: 'Frente da coxa. Nas mulheres costuma guardar mais gordura.',
  },
};

export const CIRC_O_QUE = {
  pescoco: 'Usado na fórmula do % de gordura sem dobras.',
  torax: 'Acompanha o tronco (peito e costas).',
  braco: 'Mostra se o braço está afinando.',
  bracoContraido: 'Mostra ganho de músculo.',
  cintura: 'A mais importante para a saúde: cintura alta indica gordura entre os órgãos e mais risco de diabetes e pressão alta.',
  abdomen: 'Medido na altura do umbigo, acompanha a barriga.',
  quadril: 'Com a cintura, forma a relação cintura-quadril, um indicador de risco de saúde.',
  coxa: 'Afinando ou ganhando músculo.',
  panturrilha: 'Ajuda a ver a massa muscular das pernas.',
};

export const DICAS_MEDIR = [
  'Meça sempre do mesmo jeito: de manhã, em jejum, depois de ir ao banheiro e antes do treino.',
  'Use o lado direito do corpo e tire 2 ou 3 medidas de cada ponto. O app usa o valor que você digitar, então anote a média.',
  'Se puder, evite medir na semana da menstruação: a retenção de líquido muda o peso e as medidas.',
  'Uma vez por mês basta. Medir toda semana só mostra as oscilações do dia a dia.',
];
