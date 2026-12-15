// Ciclo menstrual: fase do dia, sintomas e como o plano se adapta.
const dias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const soma = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };

export const SINTOMAS = {
  colica: { nome: 'Cólica', emoji: '😣' },
  inchaco: { nome: 'Inchaço', emoji: '🎈' },
  fadiga: { nome: 'Cansaço', emoji: '🥱' },
  doce: { nome: 'Vontade de doce', emoji: '🍫' },
  fome: { nome: 'Mais fome', emoji: '🍽️' },
  cabeca: { nome: 'Dor de cabeça', emoji: '🤕' },
  humor: { nome: 'Humor sensível', emoji: '🌧️' },
  intestino: { nome: 'Intestino alterado', emoji: '🌀' },
};

export const FASES = {
  menstrual: { nome: 'Menstruação', emoji: '🩸' },
  folicular: { nome: 'Fase folicular', emoji: '🌱' },
  ovulatoria: { nome: 'Ovulação', emoji: '🌸' },
  lutea: { nome: 'Fase lútea (pré-menstrual)', emoji: '🌙' },
};

/** Duração média do ciclo pelos últimos inícios (padrão 28, entre 21 e 40). */
export function duracaoCiclo(registros = []) {
  const ini = registros.map((r) => r.inicio).sort();
  const gaps = ini.slice(1).map((d, i) => dias(ini[i], d)).filter((g) => g >= 21 && g <= 40).slice(-6);
  return gaps.length ? Math.round(gaps.reduce((s, g) => s + g, 0) / gaps.length) : 28;
}

/** Fase do ciclo numa data. null se não houver registro antes dela. */
export function faseDoCiclo(registros = [], date) {
  const antes = registros.filter((r) => r.inicio <= date).sort((a, b) => a.inicio.localeCompare(b.inicio));
  const ult = antes[antes.length - 1];
  if (!ult) return null;
  const dur = duracaoCiclo(registros);
  const dia = dias(ult.inicio, date) + 1;
  if (dia > dur + 10) return null; // registro antigo demais para estimar
  const fimMenstr = ult.fim ? dias(ult.inicio, ult.fim) + 1 : 5;
  const ovu = dur - 14;
  const fase = dia <= fimMenstr ? 'menstrual' : dia < ovu - 1 ? 'folicular' : dia <= ovu + 1 ? 'ovulatoria' : 'lutea';
  return { fase, dia, duracao: dur, proxima: soma(ult.inicio, dur), menstruando: dia <= fimMenstr && !ult.fim ? true : dia <= fimMenstr, registro: ult };
}

/**
 * Como o dia se adapta. Calorias: na fase lútea o gasto sobe um pouco e a fome também,
 * então entra uma folga pequena (em carboidrato) em vez de brigar com o corpo.
 */
export function adaptacaoCiclo(info, sintomas = []) {
  if (!info) return null;
  const s = new Set(sintomas);
  let kcal = 0;
  const dicas = [];
  let treino = '';
  if (info.fase === 'lutea') { kcal += 100; dicas.push('Fase pré-menstrual: o corpo gasta um pouco mais e a fome aumenta. Entraram +100 kcal de folga, de preferência em carboidrato com fibra (aveia, frutas, batata-doce).'); }
  if (s.has('fome') || s.has('doce')) { kcal += 50; dicas.push('Vontade de doce? O chocolatinho já está no lanche da tarde, e fruta com pasta de amendoim também cabe no dia. Proteína em todas as refeições ajuda a segurar a fome.'); }
  if (info.fase === 'menstrual') dicas.push('Menstruação: capriche no ferro (feijão, carne, folhas escuras) com vitamina C junto (laranja, limão) e beba bastante água.');
  if (s.has('colica')) dicas.push('Para a cólica: água morna, chás (gengibre, camomila) e menos sal e cafeína hoje.');
  if (s.has('inchaco')) dicas.push('Inchaço: mais água e menos sal e ultraprocessados. Não é gordura, passa em poucos dias. Não se assuste com a balança.');
  if (s.has('intestino')) dicas.push('Intestino alterado: prefira cozidos, fibras com bastante água e evite exageros de café.');
  if (s.has('fadiga') || s.has('colica') || s.has('cabeca')) treino = 'Pegue leve no treino hoje: caminhada, alongamento, yoga ou mobilidade contam. Se estiver bem, treine normal.';
  else if (info.fase === 'folicular' || info.fase === 'ovulatoria') treino = 'Energia costuma estar em alta nesta fase: bom momento para treinos mais intensos e para subir carga.';
  else if (info.fase === 'lutea') treino = 'Na fase pré-menstrual o rendimento pode cair um pouco. Mantenha o treino, ajustando a intensidade se precisar.';
  const conforto = info.fase === 'lutea' || info.fase === 'menstrual' || s.has('doce') || s.has('fome');
  if (conforto) dicas.unshift('Cardápio no modo conforto: café e lanches mais docinhos, 2 quadradinhos de chocolate ao leite no lanche da tarde e um jantar mais aconchegante, tudo dentro das metas. Sem culpa, é adequação, não restrição.');
  return { kcal: Math.min(150, kcal), conforto, dicas, treino, pesoOscila: info.fase === 'lutea' || info.fase === 'menstrual' || s.has('inchaco') };
}
