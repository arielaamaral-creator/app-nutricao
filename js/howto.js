// Como medir cada dobra cutânea e cada circunferência: texto curto + desenho com o ponto marcado.
// Dobras: sempre do lado direito do corpo. No desenho de frente, o lado direito da pessoa fica à esquerda.

const GERAL_DOBRAS = [
  'Meça do lado direito do corpo, com a pele seca e sem passar creme.',
  'Pegue a dobra com o polegar e o indicador, puxando só a pele e a gordura (o músculo fica).',
  'Encaixe o adipômetro 1 cm abaixo dos dedos, sem soltar a dobra, e leia depois de uns 2 segundos.',
  'Faça 3 medidas em cada ponto e use a média. Se duas forem muito diferentes, meça de novo.',
  'Prefira medir de manhã, antes de treinar, e sempre a mesma pessoa medindo.',
];
const GERAL_FITA = [
  'Use fita métrica flexível, sem apertar a pele e sem deixar folga.',
  'A fita fica reta, paralela ao chão (a não ser quando o ponto pede outra coisa).',
  'Fique em pé, relaxada, respirando normal. Leia no fim de uma expiração tranquila.',
  'Meça sempre no mesmo ponto e de preferência de manhã, em jejum.',
];

// ponto: [x, y] no desenho (viewBox 120 × 260); dir: v (vertical), d (diagonal), faixa: fita em volta.
export const HOWTO = {
  d_peitoral: { titulo: 'Dobra peitoral', vista: 'frente', ponto: [45, 64], dir: 'd',
    passos: ['Dobra diagonal, acompanhando a linha entre a axila e o mamilo.', 'Homens: no meio do caminho entre a dobra da axila e o mamilo.', 'Mulheres: a um terço do caminho, mais perto da axila.'] },
  d_axilar: { titulo: 'Dobra axilar média', vista: 'frente', ponto: [37, 90], dir: 'v',
    passos: ['Na lateral do tronco, numa linha reta que desce do meio da axila.', 'Na altura da ponta de baixo do osso do peito (esterno).', 'Dobra vertical. Levante um pouco o braço para dar espaço.'] },
  d_triceps: { titulo: 'Dobra do tríceps', vista: 'costas', ponto: [95, 84], dir: 'v',
    passos: ['Na parte de trás do braço, com o braço solto ao lado do corpo.', 'No ponto médio entre a ponta do ombro e a ponta do cotovelo (marque com a fita).', 'Dobra vertical, bem no meio da parte de trás do braço.'] },
  d_subescapular: { titulo: 'Dobra subescapular', vista: 'costas', ponto: [73, 76], dir: 'd',
    passos: ['Nas costas, logo abaixo da ponta de baixo da escápula (o osso da "asa").', 'Cerca de 2 cm abaixo dessa ponta.', 'Dobra diagonal, descendo para fora, a uns 45 graus.'] },
  d_abdominal: { titulo: 'Dobra abdominal', vista: 'frente', ponto: [54, 110], dir: 'v',
    passos: ['Cerca de 2 cm ao lado direito do umbigo.', 'Dobra vertical.', 'Barriga relaxada, sem encolher.'] },
  d_suprailiaca: { titulo: 'Dobra supra-ilíaca', vista: 'frente', ponto: [40, 128], dir: 'd',
    passos: ['Logo acima do osso do quadril (crista ilíaca), na lateral, um pouco para a frente.', 'Dobra diagonal, acompanhando o desenho natural do osso.', 'Fique em pé, com o peso igual nas duas pernas.'] },
  d_coxa: { titulo: 'Dobra da coxa', vista: 'frente', ponto: [47, 184], dir: 'v',
    passos: ['Na frente da coxa, no ponto médio entre a virilha e o alto do joelho (patela).', 'Dobra vertical.', 'Perna relaxada, com o peso na outra perna.'] },

  pescoco: { titulo: 'Pescoço', vista: 'frente', faixa: [52, 68, 40],
    passos: ['Logo abaixo do "pomo de Adão" (laringe).', 'Fita levemente inclinada para a frente, olhando reto para a frente.'] },
  torax: { titulo: 'Tórax', vista: 'frente', faixa: [34, 86, 66],
    passos: ['Na altura dos mamilos (mulheres: logo abaixo das axilas, por cima do busto).', 'Braços soltos e respiração normal.'] },
  braco: { titulo: 'Braço relaxado', vista: 'frente', faixa: [18, 33, 84],
    passos: ['Braço solto ao lado do corpo.', 'No ponto médio entre a ponta do ombro e o cotovelo.'] },
  bracoContraido: { titulo: 'Braço contraído', vista: 'frente', faixa: [87, 102, 84],
    passos: ['Dobre o cotovelo a 90 graus e contraia o bíceps com força.', 'Meça na parte mais alta do músculo.'] },
  cintura: { titulo: 'Cintura', vista: 'frente', faixa: [40, 80, 100],
    passos: ['Na parte mais fina do tronco, entre a última costela e o osso do quadril.', 'Se não houver uma parte mais fina, use o ponto médio entre os dois.'] },
  abdomen: { titulo: 'Abdômen', vista: 'frente', faixa: [39, 81, 112],
    passos: ['Na altura do umbigo.', 'Barriga relaxada, sem encolher e sem estufar.'] },
  quadril: { titulo: 'Quadril', vista: 'frente', faixa: [36, 84, 146],
    passos: ['Na parte mais saliente do bumbum, olhando de lado.', 'Pés juntos e fita bem reta.'] },
  coxa: { titulo: 'Coxa', vista: 'frente', faixa: [37, 58, 166],
    passos: ['Logo abaixo da dobra do bumbum (prega glútea), na parte mais grossa da coxa.', 'Pernas um pouco afastadas, peso igual nas duas.'] },
  panturrilha: { titulo: 'Panturrilha', vista: 'frente', faixa: [42, 56, 212],
    passos: ['Na parte mais grossa da batata da perna.', 'Em pé, com o peso igual nas duas pernas.'] },
};

export const HOWTO_GERAL = {
  dobras: { titulo: 'Como medir as dobras', passos: GERAL_DOBRAS },
  circ: { titulo: 'Como medir com a fita', passos: GERAL_FITA },
};

const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${120 - Number(x)} ${y}`);
const ARM = 'M34 52 Q24 56 22 80 L18 128 Q17 140 22 142 Q26 140 27 128 L33 88 Z';
const LEG = 'M37 152 L59 152 L57 200 L55 244 Q50 252 44 250 L43 200 Q36 178 37 152 Z';
const BODY = `<circle cx="60" cy="21" r="13"/><rect x="54" y="31" width="12" height="14" rx="4"/>
  <path d="M34 50 Q60 42 86 50 L84 92 Q78 110 80 126 Q86 140 84 156 L36 156 Q34 140 40 126 Q42 110 36 92 Z"/>
  <path d="${ARM}"/><path d="${mirror(ARM)}"/><path d="${LEG}"/><path d="${mirror(LEG)}"/>`;

/** Desenho do corpo com o ponto (ou a faixa da fita) marcado. */
export function howtoSvg(key) {
  const h = HOWTO[key];
  if (!h) return '';
  let mark = '';
  if (h.faixa) {
    const [x1, x2, y] = h.faixa;
    mark = `<ellipse cx="${(x1 + x2) / 2}" cy="${y}" rx="${(x2 - x1) / 2 + 2}" ry="3.2" class="ht-tape"/>`;
  } else {
    const [x, y] = h.ponto;
    const d = h.dir === 'd' ? [-5, -5, 5, 5] : [0, -7, 0, 7];
    mark = `<circle cx="${x}" cy="${y}" r="9" class="ht-halo"/><line x1="${x + d[0]}" y1="${y + d[1]}" x2="${x + d[2]}" y2="${y + d[3]}" class="ht-fold"/><circle cx="${x}" cy="${y}" r="2.6" class="ht-dot"/>`;
  }
  const back = h.vista === 'costas';
  return `<svg class="ht-svg" viewBox="0 0 120 262" role="img" aria-label="${h.titulo}: ${back ? 'vista de costas' : 'vista de frente'}">
    <g class="ht-body">${BODY}</g>
    ${back ? '<path d="M60 50 L60 150" class="ht-spine"/>' : '<circle cx="60" cy="112" r="1.6" class="ht-navel"/>'}
    ${mark}
    <text x="60" y="260" text-anchor="middle" class="ht-cap">${back ? 'costas' : 'frente'}</text>
  </svg>`;
}

/** Conteúdo da janela de ajuda. */
export function howtoHtml(key, esc) {
  const g = HOWTO_GERAL[key];
  if (g) return `<h3>${esc(g.titulo)}</h3><ol class="ht-steps">${g.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>`;
  const h = HOWTO[key];
  if (!h) return '';
  const geral = key.startsWith('d_') ? 'dobras' : 'circ';
  return `<h3>${esc(h.titulo)}</h3>
    <div class="ht-wrap"><div class="ht-3d" data-guide="${key}"></div><ol class="ht-steps">${h.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol></div>
    <button class="link" data-act="howto" data-key="${geral}">${geral === 'dobras' ? 'Dicas gerais para medir dobras' : 'Dicas gerais para usar a fita'}</button>`;
}
