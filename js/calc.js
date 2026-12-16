// Cálculos de composição corporal e gasto energético.
// Todas as fórmulas são estimativas populacionais. Ver README para referências.

export const SKINFOLDS = {
  peitoral: 'Peitoral',
  axilar: 'Axilar média',
  triceps: 'Tríceps',
  subescapular: 'Subescapular',
  abdominal: 'Abdominal',
  suprailiaca: 'Supra-ilíaca',
  coxa: 'Coxa',
};

export const CIRCUMFERENCES = {
  pescoco: 'Pescoço',
  torax: 'Tórax',
  braco: 'Braço relaxado',
  bracoContraido: 'Braço contraído',
  cintura: 'Cintura',
  abdomen: 'Abdômen',
  quadril: 'Quadril',
  coxa: 'Coxa',
  panturrilha: 'Panturrilha',
};

export const PROTOCOLS = {
  jp7: {
    nome: 'Jackson-Pollock 7 dobras',
    dobras: { M: ['peitoral', 'axilar', 'triceps', 'subescapular', 'abdominal', 'suprailiaca', 'coxa'],
              F: ['peitoral', 'axilar', 'triceps', 'subescapular', 'abdominal', 'suprailiaca', 'coxa'] },
  },
  jp3: {
    nome: 'Jackson-Pollock 3 dobras',
    dobras: { M: ['peitoral', 'abdominal', 'coxa'], F: ['triceps', 'suprailiaca', 'coxa'] },
  },
};

export const ACTIVITY = {
  sedentario: { nome: 'Sedentária (pouco ou nenhum exercício)', fator: 1.2 },
  leve: { nome: 'Leve (1 a 3 treinos por semana)', fator: 1.375 },
  moderado: { nome: 'Moderada (3 a 5 treinos por semana)', fator: 1.55 },
  intenso: { nome: 'Intensa (6 ou 7 treinos por semana)', fator: 1.725 },
  muitoIntenso: { nome: 'Muito intensa (treino pesado + trabalho físico)', fator: 1.9 },
};

// Proteína e gordura em g por kg do PESO DE REFERÊNCIA (ver pesoReferencia), com um mínimo por kg de massa magra.
// Perder: déficit de 500 kcal, no máximo 25% do gasto (diretriz AHA/ACC/TOS 2013: 500 a 750 kcal).
// Proteína 1,2–1,6 g/kg na perda de peso, ou ~1,5 g/kg de massa magra (orientação conjunta ACLM/ASN/OMA/TOS 2025
// para quem usa GLP-1); usar o peso total superestima a necessidade de quem tem sobrepeso.
export const GOALS = {
  perder: { nome: 'Perder gordura', deficit: 500, deficitMax: 0.25, proteinaGkg: 1.6, proteinaMagra: 1.8, gorduraGkg: 0.8 },
  manter: { nome: 'Manter o peso', fatorKcal: 1.0, proteinaGkg: 1.4, proteinaMagra: 1.6, gorduraGkg: 0.9 },
  ganhar: { nome: 'Ganhar massa', fatorKcal: 1.1, proteinaGkg: 1.6, proteinaMagra: 1.8, gorduraGkg: 1.0 },
  // Combinações (a pessoa pode marcar mais de um objetivo):
  // Emagrecer + ganhar massa = recomposição: déficit pequeno (300 kcal, no máx. 15%) e proteína no alto da faixa
  // (1,6–2,2 g/kg; ISSN 2017, Barakat 2020), para perder gordura sem sacrificar músculo. Pede treino de força.
  recompor: { nome: 'Emagrecer e ganhar massa', deficit: 300, deficitMax: 0.15, proteinaGkg: 1.8, proteinaMagra: 2.0, gorduraGkg: 0.8 },
  // Manter o peso + ganhar massa: calorias de manutenção, proteína alta.
  tonificar: { nome: 'Manter o peso e ganhar massa', fatorKcal: 1.0, proteinaGkg: 1.8, proteinaMagra: 2.0, gorduraGkg: 0.9 },
  // Engordar (sem foco em músculo): superávit maior, proteína de manutenção.
  engordar: { nome: 'Ganhar peso', fatorKcal: 1.15, proteinaGkg: 1.4, proteinaMagra: 1.6, gorduraGkg: 1.0 },
};

// Escolhas que aparecem para a pessoa. Peso (emagrecer, manter, engordar) é uma escolha só; massa soma com qualquer uma.
export const OBJETIVOS = {
  emagrecer: 'Emagrecer',
  manter: 'Manter o peso',
  engordar: 'Ganhar peso',
  massa: 'Ganhar massa muscular',
};
export const OBJ_PESO = ['emagrecer', 'manter', 'engordar'];

/** Lista de escolhas → chave de GOALS usada nos cálculos. */
export function objetivoDe(lista = []) {
  const l = new Set(lista);
  const massa = l.has('massa');
  if (l.has('emagrecer')) return massa ? 'recompor' : 'perder';
  if (l.has('engordar')) return massa ? 'ganhar' : 'engordar';
  if (l.has('manter')) return massa ? 'tonificar' : 'manter';
  return massa ? 'ganhar' : 'manter';
}

/** Chave de GOALS → lista de escolhas (para perfis antigos que só têm "objetivo"). */
export function escolhasDe(objetivo) {
  return { perder: ['emagrecer'], manter: ['manter'], ganhar: ['engordar', 'massa'], recompor: ['emagrecer', 'massa'], tonificar: ['manter', 'massa'], engordar: ['engordar'] }[objetivo] || ['manter'];
}

/** Para onde o peso deve ir: perder, manter ou ganhar (ritmo, recados do nutri). */
export function direcao(objetivo) {
  if (objetivo === 'perder' || objetivo === 'recompor') return 'perder';
  if (objetivo === 'ganhar' || objetivo === 'engordar') return 'ganhar';
  return 'manter';
}

/**
 * Peso-meta: quanto falta e em quanto tempo, no ritmo do plano (7.700 kcal ≈ 1 kg de gordura).
 * Avisa quando a meta não combina com o objetivo ou fica abaixo do IMC 18,5.
 */
export function previsaoMeta({ peso, meta, altura, kcalDia, gasto }) {
  if (!(peso > 0) || !(meta > 0)) return null;
  const falta = meta - peso;
  const out = { falta, avisos: [] };
  if (altura) {
    const minimo = 18.5 * (altura / 100) ** 2;
    if (meta < minimo) out.avisos.push(`Essa meta deixa o IMC abaixo de 18,5. Um peso saudável para a sua altura começa em ${minimo.toFixed(0)} kg.`);
  }
  if (Math.abs(falta) < 0.5) { out.chegou = true; return out; }
  const kgSemana = gasto && kcalDia ? ((kcalDia - gasto) * 7) / 7700 : 0;
  if (kgSemana && Math.sign(kgSemana) !== Math.sign(falta)) out.avisos.push(falta < 0 ? 'Sua meta é perder peso, mas o objetivo marcado não está em déficit. Marque "Emagrecer".' : 'Sua meta é ganhar peso, mas o objetivo marcado não está em superávit. Marque "Ganhar peso" ou "Ganhar massa muscular".');
  else if (Math.abs(kgSemana) >= 0.05) { out.kgSemana = kgSemana; out.semanas = Math.ceil(Math.abs(falta / kgSemana)); }
  return out;
}

/** Mínimo de calorias do dia: abaixo disso fica difícil cobrir vitaminas e minerais (1200 mulher, 1500 homem). */
export function pisoKcal(sexo) {
  return sexo === 'M' ? 1500 : 1200;
}

/**
 * Peso usado para calcular proteína e gordura. Com IMC acima de 25 usa o peso ajustado
 * (peso do IMC 25 + 25% do que passa dele), como se faz na clínica: a gordura extra não pede mais proteína.
 */
export function pesoReferencia(peso, altura) {
  if (!peso || !altura) return peso;
  const h = altura / 100;
  const ideal = 25 * h * h;
  return peso > ideal ? ideal + 0.25 * (peso - ideal) : peso;
}

export function ageFrom(birthDate, onDate = new Date()) {
  if (!birthDate) return null;
  const b = new Date(birthDate + 'T12:00:00');
  const d = new Date(onDate);
  let age = d.getFullYear() - b.getFullYear();
  const m = d.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && d.getDate() < b.getDate())) age--;
  return age;
}

// Densidade corporal por Jackson-Pollock. sum em mm, age em anos.
export function bodyDensity(protocol, sex, sum, age) {
  if (protocol === 'jp7') {
    return sex === 'M'
      ? 1.112 - 0.00043499 * sum + 0.00000055 * sum ** 2 - 0.00028826 * age
      : 1.097 - 0.00046971 * sum + 0.00000056 * sum ** 2 - 0.00012828 * age;
  }
  if (protocol === 'jp3') {
    return sex === 'M'
      ? 1.10938 - 0.0008267 * sum + 0.0000016 * sum ** 2 - 0.0002574 * age
      : 1.0994921 - 0.0009929 * sum + 0.0000023 * sum ** 2 - 0.0001392 * age;
  }
  throw new Error('Protocolo desconhecido: ' + protocol);
}

// Equação de Siri (1961).
export function siri(density) {
  return 495 / density - 450;
}

// Método da Marinha dos EUA, usado quando não há dobras. Medidas em cm.
export function navyBodyFat(sex, heightCm, neck, waist, hip) {
  if (!heightCm || !neck || !waist) return null;
  if (sex === 'M') {
    if (waist - neck <= 0) return null;
    return 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(heightCm)) - 450;
  }
  if (!hip || waist + hip - neck <= 0) return null;
  return 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(heightCm)) - 450;
}

export function mifflin(sex, weightKg, heightCm, age) {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'M' ? 5 : -161);
}

export function katchMcArdle(leanMassKg) {
  return 370 + 21.6 * leanMassKg;
}

export function bmi(weightKg, heightCm) {
  const h = heightCm / 100;
  return weightKg / (h * h);
}

export function bmiLabel(v) {
  if (v < 18.5) return 'Abaixo do peso';
  if (v < 25) return 'Peso adequado';
  if (v < 30) return 'Sobrepeso';
  if (v < 35) return 'Obesidade grau I';
  if (v < 40) return 'Obesidade grau II';
  return 'Obesidade grau III';
}

/**
 * Resultado completo de uma avaliação.
 * profile: { sexo, nascimento, altura, atividade, objetivo }
 * assessment: { data, peso, altura?, protocolo, dobras: {...}, circ: {...} }
 */
export function evaluate(profile, assessment) {
  const sex = profile.sexo;
  const height = Number(assessment.altura || profile.altura);
  const weight = Number(assessment.peso);
  const age = ageFrom(profile.nascimento, assessment.data ? new Date(assessment.data + 'T12:00:00') : new Date());
  const out = { idade: age, peso: weight, altura: height, avisos: [] };
  if (!weight || !height || age == null || !sex) {
    out.avisos.push('Preencha sexo, data de nascimento, altura e peso.');
    return out;
  }

  out.imc = bmi(weight, height);
  out.imcClasse = bmiLabel(out.imc);

  const c = assessment.circ || {};
  if (c.cintura && c.quadril) out.rcq = c.cintura / c.quadril;
  if (c.cintura) out.rce = c.cintura / height;

  // % de gordura: dobras (preferido) ou Marinha.
  const proto = PROTOCOLS[assessment.protocolo];
  if (proto) {
    const sites = proto.dobras[sex];
    const values = sites.map((s) => Number(assessment.dobras?.[s]));
    if (values.every((v) => v > 0)) {
      out.somaDobras = values.reduce((a, b) => a + b, 0);
      out.densidade = bodyDensity(assessment.protocolo, sex, out.somaDobras, age);
      out.percGordura = siri(out.densidade);
      out.metodoGordura = proto.nome + ' + Siri';
    }
  }
  if (out.percGordura == null && Number(assessment.gorduraPct) > 0) {
    out.percGordura = Number(assessment.gorduraPct);
    out.metodoGordura = 'Informado';
  }
  if (out.percGordura == null) {
    const navy = navyBodyFat(sex, height, Number(c.pescoco), Number(c.cintura), Number(c.quadril));
    if (navy != null) {
      out.percGordura = navy;
      out.metodoGordura = 'Circunferências (método da Marinha dos EUA)';
    }
  }
  if (out.percGordura != null) {
    out.percGordura = Math.max(2, Math.min(70, out.percGordura));
    out.massaGorda = weight * out.percGordura / 100;
    out.massaMagra = weight - out.massaGorda;
  }

  // Metabolismo basal e gasto total.
  out.tmbMifflin = mifflin(sex, weight, height, age);
  if (out.massaMagra) out.tmbKatch = katchMcArdle(out.massaMagra);
  // Com IMC 30 ou mais, a % de gordura estimada por dobras ou fita costuma vir baixa e o Katch-McArdle
  // superestima o basal. O Mifflin-St Jeor é a equação mais precisa nesse grupo (Frankenfield 2005; Academy of Nutrition and Dietetics).
  const usaKatch = out.tmbKatch && out.imc < 30;
  out.tmb = usaKatch ? out.tmbKatch : out.tmbMifflin;
  out.metodoTmb = usaKatch ? 'Katch-McArdle (usa a massa magra)' : (out.tmbKatch ? 'Mifflin-St Jeor (mais confiável com IMC acima de 30)' : 'Mifflin-St Jeor');
  out.sexo = sex;
  out.pesoRef = pesoReferencia(weight, height);
  const act = ACTIVITY[profile.atividade] || ACTIVITY.leve;
  out.fatorAtividade = act.fator;
  out.get = out.tmb * act.fator;
  return out;
}

/**
 * Metas diárias de calorias e macros.
 * dayType: 'normal' | 'treino' | 'descanso'
 */
export function dailyTargets(evaluation, goalKey, dayType = 'normal') {
  const goal = GOALS[goalKey] || GOALS.manter;
  const ref = evaluation.pesoRef || pesoReferencia(evaluation.peso, evaluation.altura);
  let kcal = goal.deficit ? evaluation.get - Math.min(goal.deficit, evaluation.get * goal.deficitMax) : evaluation.get * goal.fatorKcal;
  if (dayType === 'treino') kcal += 150;
  if (dayType === 'descanso') kcal -= 150;
  kcal = Math.max(kcal, pisoKcal(evaluation.sexo));

  // Proteína para preservar a massa magra: pelo peso de referência ou pela massa magra (o que for maior), até 2 g/kg.
  let p = goal.proteinaGkg * ref;
  if (evaluation.massaMagra) p = Math.max(p, goal.proteinaMagra * evaluation.massaMagra);
  p = Math.min(p, 2 * ref);
  // Gordura: pelo peso de referência, mas pelo menos 20% das calorias.
  const f = Math.max(goal.gorduraGkg * ref, kcal * 0.2 / 9);
  const c = Math.max(50, (kcal - p * 4 - f * 9) / 4);
  kcal = p * 4 + f * 9 + c * 4;
  return { kcal, p, c, f, pesoRef: ref };
}
