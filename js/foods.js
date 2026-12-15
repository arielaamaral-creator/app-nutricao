// Valores aproximados por 100 g (ou 100 ml), baseados na Tabela TACO (Unicamp)
// e, quando o alimento não consta nela, na USDA FoodData Central.
// grupo: carb | leguminosa | proteina | laticinio | fruta | gordura | vegetal
// unidade: medida caseira usada para exibir a porção.

export const FOODS = [
  // Carboidratos
  { id: 'arroz', nome: 'Arroz branco cozido', grupo: 'carb', kcal: 128, p: 2.5, c: 28.1, f: 0.2, unidade: { nome: 'colher de sopa cheia', g: 25 } },
  { id: 'arrozInt', nome: 'Arroz integral cozido', grupo: 'carb', kcal: 124, p: 2.6, c: 25.8, f: 1.0, unidade: { nome: 'colher de sopa cheia', g: 25 } },
  { id: 'batata', nome: 'Batata inglesa cozida', grupo: 'carb', kcal: 52, p: 1.2, c: 11.9, f: 0.0, unidade: { nome: 'unidade média', g: 140 } },
  { id: 'batataDoce', nome: 'Batata-doce cozida', grupo: 'carb', kcal: 77, p: 0.6, c: 18.4, f: 0.1, unidade: { nome: 'unidade média', g: 150 } },
  { id: 'macarrao', nome: 'Macarrão cozido', grupo: 'carb', kcal: 158, p: 5.8, c: 30.9, f: 0.9, unidade: { nome: 'pegador', g: 50 } },
  { id: 'mandioca', nome: 'Mandioca cozida', grupo: 'carb', kcal: 125, p: 0.6, c: 30.1, f: 0.3, unidade: { nome: 'pedaço médio', g: 50 } },
  { id: 'cuscuz', nome: 'Cuscuz de milho cozido', grupo: 'carb', kcal: 113, p: 2.2, c: 25.3, f: 0.7, unidade: { nome: 'fatia média', g: 60 } },
  { id: 'paoFrances', nome: 'Pão francês', grupo: 'carb', kcal: 300, p: 8.0, c: 58.6, f: 3.1, unidade: { nome: 'unidade', g: 50 }, porUnidade: true },
  { id: 'paoIntegral', nome: 'Pão de forma integral', grupo: 'carb', kcal: 253, p: 9.4, c: 49.9, f: 3.7, unidade: { nome: 'fatia', g: 25 }, porUnidade: true },
  { id: 'tapioca', nome: 'Tapioca (goma hidratada)', grupo: 'carb', kcal: 240, p: 0.0, c: 59.0, f: 0.0, unidade: { nome: 'colher de sopa', g: 15 } },
  { id: 'aveia', nome: 'Aveia em flocos', grupo: 'carb', kcal: 394, p: 13.9, c: 66.6, f: 8.5, unidade: { nome: 'colher de sopa', g: 15 } },

  // Leguminosas
  { id: 'feijaoCarioca', nome: 'Feijão carioca cozido', grupo: 'leguminosa', kcal: 76, p: 4.8, c: 13.6, f: 0.5, unidade: { nome: 'concha média', g: 100 } },
  { id: 'feijaoPreto', nome: 'Feijão preto cozido', grupo: 'leguminosa', kcal: 77, p: 4.5, c: 14.0, f: 0.5, unidade: { nome: 'concha média', g: 100 } },
  { id: 'lentilha', nome: 'Lentilha cozida', grupo: 'leguminosa', kcal: 93, p: 6.3, c: 16.3, f: 0.5, unidade: { nome: 'concha média', g: 100 } },
  { id: 'graoBico', nome: 'Grão-de-bico cozido', grupo: 'leguminosa', kcal: 164, p: 8.9, c: 27.4, f: 2.6, unidade: { nome: 'colher de sopa', g: 22 } },

  // Proteínas
  { id: 'frango', nome: 'Peito de frango grelhado', grupo: 'proteina', kcal: 159, p: 32.0, c: 0.0, f: 2.5, unidade: { nome: 'filé médio', g: 100 } },
  { id: 'patinho', nome: 'Patinho grelhado', grupo: 'proteina', kcal: 219, p: 35.9, c: 0.0, f: 7.3, unidade: { nome: 'bife médio', g: 100 } },
  { id: 'tilapia', nome: 'Tilápia grelhada', grupo: 'proteina', kcal: 128, p: 26.2, c: 0.0, f: 2.7, unidade: { nome: 'filé médio', g: 120 } },
  { id: 'atum', nome: 'Atum em água (lata)', grupo: 'proteina', kcal: 116, p: 25.5, c: 0.0, f: 0.8, unidade: { nome: 'lata drenada', g: 120 } },
  { id: 'ovo', nome: 'Ovo cozido', grupo: 'proteina', kcal: 146, p: 13.3, c: 0.6, f: 9.5, unidade: { nome: 'unidade', g: 50 }, porUnidade: true, maxUnidades: 3 },
  { id: 'tofu', nome: 'Tofu', grupo: 'proteina', kcal: 76, p: 8.1, c: 1.9, f: 4.8, unidade: { nome: 'fatia', g: 50 } },

  // Laticínios e suplementos (proteína de lanche)
  { id: 'iogurte', nome: 'Iogurte natural desnatado', grupo: 'laticinio', kcal: 41, p: 3.8, c: 5.8, f: 0.3, unidade: { nome: 'pote', g: 170 } },
  { id: 'cottage', nome: 'Queijo cottage', grupo: 'laticinio', kcal: 98, p: 11.1, c: 3.4, f: 4.3, unidade: { nome: 'colher de sopa', g: 30 } },
  { id: 'minas', nome: 'Queijo minas frescal', grupo: 'laticinio', kcal: 264, p: 17.4, c: 3.2, f: 20.2, unidade: { nome: 'fatia', g: 30 } },
  { id: 'leite', nome: 'Leite desnatado', grupo: 'laticinio', kcal: 35, p: 3.4, c: 4.9, f: 0.0, unidade: { nome: 'copo (ml)', g: 200 } },
  { id: 'whey', nome: 'Whey protein', grupo: 'laticinio', kcal: 400, p: 80.0, c: 8.0, f: 6.0, unidade: { nome: 'scoop', g: 30 } },

  // Frutas
  { id: 'banana', nome: 'Banana prata', grupo: 'fruta', kcal: 98, p: 1.3, c: 26.0, f: 0.1, unidade: { nome: 'unidade', g: 70 } },
  { id: 'maca', nome: 'Maçã', grupo: 'fruta', kcal: 56, p: 0.3, c: 15.2, f: 0.0, unidade: { nome: 'unidade', g: 130 } },
  { id: 'mamao', nome: 'Mamão papaia', grupo: 'fruta', kcal: 40, p: 0.5, c: 10.4, f: 0.1, unidade: { nome: 'fatia média', g: 150 } },
  { id: 'morango', nome: 'Morango', grupo: 'fruta', kcal: 30, p: 0.9, c: 6.8, f: 0.3, unidade: { nome: 'xícara', g: 150 } },
  { id: 'laranja', nome: 'Laranja pera', grupo: 'fruta', kcal: 37, p: 1.0, c: 8.9, f: 0.1, unidade: { nome: 'unidade', g: 180 } },
  { id: 'manga', nome: 'Manga', grupo: 'fruta', kcal: 51, p: 0.9, c: 12.8, f: 0.2, unidade: { nome: 'fatia grande', g: 140 } },

  // Gorduras
  { id: 'azeite', nome: 'Azeite de oliva', grupo: 'gordura', kcal: 884, p: 0.0, c: 0.0, f: 100.0, unidade: { nome: 'colher de chá', g: 4 } },
  { id: 'abacate', nome: 'Abacate', grupo: 'gordura', kcal: 96, p: 1.2, c: 6.0, f: 8.4, unidade: { nome: 'colher de sopa', g: 30 } },
  { id: 'pastaAmendoim', nome: 'Pasta de amendoim', grupo: 'gordura', kcal: 588, p: 25.0, c: 20.0, f: 50.0, unidade: { nome: 'colher de sopa', g: 15 } },
  { id: 'castanha', nome: 'Castanha-do-pará', grupo: 'gordura', kcal: 643, p: 14.5, c: 15.1, f: 63.5, unidade: { nome: 'unidade', g: 4 }, porUnidade: true },

  // Vegetais (porção livre, contam pouco)
  { id: 'salada', nome: 'Salada crua (folhas, tomate, cenoura)', grupo: 'vegetal', kcal: 20, p: 1.0, c: 4.0, f: 0.2, unidade: { nome: 'prato de sobremesa', g: 100 } },
  { id: 'legumes', nome: 'Legumes cozidos (brócolis, abobrinha, vagem)', grupo: 'vegetal', kcal: 25, p: 1.8, c: 4.5, f: 0.3, unidade: { nome: 'pires', g: 100 } },
];

export const FOOD_BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f]));

export const GROUP_NAMES = {
  carb: 'Carboidratos',
  leguminosa: 'Leguminosas',
  proteina: 'Proteínas',
  laticinio: 'Laticínios e suplementos',
  fruta: 'Frutas',
  gordura: 'Gorduras',
  vegetal: 'Vegetais',
};
