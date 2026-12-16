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
  { id: 'cacau', nome: 'Cacau em pó (sem açúcar)', grupo: 'outros', kcal: 228, p: 19.6, c: 54.3, f: 13.7, unidade: { nome: 'colher de sopa', g: 6 } },
  { id: 'chocolateLeite', nome: 'Chocolate ao leite', grupo: 'outros', kcal: 540, p: 7.2, c: 59.6, f: 30.3, unidade: { nome: 'quadradinho', g: 10 } },
  { id: 'chocolate70', nome: 'Chocolate 70% cacau', grupo: 'outros', kcal: 579, p: 7.8, c: 45.9, f: 42.6, unidade: { nome: 'quadradinho', g: 10 } },
  { id: 'oregano', nome: 'Orégano seco', grupo: 'outros', kcal: 265, p: 9.0, c: 68.9, f: 4.3, unidade: { nome: 'colher de chá', g: 1 } },
  { id: 'polpaMaracuja', nome: 'Polpa de maracujá congelada', grupo: 'outros', kcal: 39, p: 0.8, c: 9.6, f: 0.2, unidade: { nome: 'pacote', g: 100 } },
  { id: 'creatina', nome: 'Creatina', grupo: 'outros', kcal: 0, p: 0, c: 0, f: 0, unidade: { nome: 'sachê', g: 3 } },
  { id: 'multivit', nome: 'Multivitamínico (cápsula)', grupo: 'outros', kcal: 0, p: 0, c: 0, f: 0, unidade: { nome: 'cápsula', g: 1 } },
  { id: 'colageno', nome: 'Colágeno hidrolisado', grupo: 'outros', kcal: 360, p: 90, c: 0, f: 0, unidade: { nome: 'dose', g: 10 } },
  { id: 'albumina', nome: 'Albumina', grupo: 'outros', kcal: 380, p: 80, c: 6, f: 0.5, unidade: { nome: 'dose', g: 30 } },
  { id: 'omega3', nome: 'Ômega 3 (cápsula)', grupo: 'outros', kcal: 900, p: 0, c: 0, f: 100, unidade: { nome: 'cápsula', g: 1 } },
  { id: 'cafeina', nome: 'Cafeína (cápsula)', grupo: 'outros', kcal: 0, p: 0, c: 0, f: 0, unidade: { nome: 'cápsula', g: 1 } },
  { id: 'preTreino', nome: 'Pré-treino', grupo: 'outros', kcal: 0, p: 0, c: 0, f: 0, unidade: { nome: 'dose', g: 10 } },
  { id: 'vitD', nome: 'Vitamina D (gota/cápsula)', grupo: 'outros', kcal: 0, p: 0, c: 0, f: 0, unidade: { nome: 'dose', g: 1 } },
  { id: 'magnesio', nome: 'Magnésio (cápsula)', grupo: 'outros', kcal: 0, p: 0, c: 0, f: 0, unidade: { nome: 'cápsula', g: 1 } },
  { id: 'ferro', nome: 'Ferro (cápsula)', grupo: 'outros', kcal: 0, p: 0, c: 0, f: 0, unidade: { nome: 'cápsula', g: 1 } },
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

  // ---- Mais opções ----
  { id: 'inhame', nome: 'Inhame cozido', grupo: 'carb', kcal: 97, p: 2.1, c: 23.2, f: 0.2, unidade: { nome: 'pedaço médio', g: 80 } },
  { id: 'mandioquinha', nome: 'Mandioquinha cozida', grupo: 'carb', kcal: 80, p: 0.9, c: 18.9, f: 0.2, unidade: { nome: 'unidade média', g: 80 } },
  { id: 'abobora', nome: 'Abóbora cabotiá cozida', grupo: 'carb', kcal: 48, p: 1.4, c: 10.8, f: 0.7, unidade: { nome: 'pedaço médio', g: 80 } },
  { id: 'milho', nome: 'Milho verde (lata, drenado)', grupo: 'carb', kcal: 98, p: 3.2, c: 17.1, f: 2.4, unidade: { nome: 'colher de sopa', g: 20 } },
  { id: 'quinoa', nome: 'Quinoa cozida', grupo: 'carb', kcal: 120, p: 4.4, c: 21.3, f: 1.9, unidade: { nome: 'colher de sopa', g: 20 } },
  { id: 'macarraoInt', nome: 'Macarrão integral cozido', grupo: 'carb', kcal: 124, p: 5.3, c: 26.5, f: 0.5, unidade: { nome: 'pegador', g: 50 } },
  { id: 'polenta', nome: 'Polenta cozida', grupo: 'carb', kcal: 70, p: 1.6, c: 15.6, f: 0.2, unidade: { nome: 'fatia', g: 80 } },
  { id: 'paoForma', nome: 'Pão de forma tradicional', grupo: 'carb', kcal: 266, p: 7.6, c: 50.6, f: 3.3, unidade: { nome: 'fatia', g: 25 }, porUnidade: true },
  { id: 'paoSirio', nome: 'Pão sírio', grupo: 'carb', kcal: 275, p: 8.9, c: 55.7, f: 1.2, unidade: { nome: 'unidade pequena', g: 40 }, porUnidade: true },
  { id: 'wrap', nome: 'Wrap / rap integral', grupo: 'carb', kcal: 300, p: 8.0, c: 50.0, f: 7.0, unidade: { nome: 'unidade', g: 40 }, porUnidade: true },
  { id: 'torrada', nome: 'Torrada integral', grupo: 'carb', kcal: 373, p: 11.0, c: 69.0, f: 5.0, unidade: { nome: 'unidade', g: 8 }, porUnidade: true, maxUnidades: 6 },
  { id: 'biscoitoArroz', nome: 'Biscoito de arroz', grupo: 'carb', kcal: 380, p: 8.0, c: 80.0, f: 3.0, unidade: { nome: 'unidade', g: 9 }, porUnidade: true, maxUnidades: 6 },
  { id: 'granola', nome: 'Granola sem açúcar', grupo: 'carb', kcal: 420, p: 10.0, c: 64.0, f: 14.0, unidade: { nome: 'colher de sopa', g: 10 } },
  { id: 'farinhaMandioca', nome: 'Farinha de mandioca', grupo: 'carb', kcal: 361, p: 1.6, c: 87.9, f: 0.3, unidade: { nome: 'colher de sopa', g: 10 } },
  { id: 'flocosMilho', nome: 'Cereal de milho sem açúcar', grupo: 'carb', kcal: 370, p: 7.0, c: 84.0, f: 1.0, unidade: { nome: 'xícara', g: 30 } },
  { id: 'ervilha', nome: 'Ervilha (lata, drenada)', grupo: 'leguminosa', kcal: 74, p: 4.6, c: 13.4, f: 0.4, unidade: { nome: 'colher de sopa', g: 20 } },
  { id: 'feijaoBranco', nome: 'Feijão branco cozido', grupo: 'leguminosa', kcal: 102, p: 6.6, c: 18.6, f: 0.5, unidade: { nome: 'concha média', g: 100 } },
  { id: 'edamame', nome: 'Edamame', grupo: 'leguminosa', kcal: 121, p: 11.9, c: 8.9, f: 5.2, unidade: { nome: 'xícara', g: 75 } },
  { id: 'coxaFrango', nome: 'Coxa/sobrecoxa sem pele assada', grupo: 'proteina', kcal: 179, p: 24.8, c: 0.0, f: 8.2, unidade: { nome: 'unidade', g: 90 } },
  { id: 'carneMoida', nome: 'Carne moída (patinho) refogada', grupo: 'proteina', kcal: 212, p: 26.7, c: 0.0, f: 10.9, unidade: { nome: 'colher de sopa', g: 25 } },
  { id: 'alcatra', nome: 'Alcatra grelhada', grupo: 'proteina', kcal: 241, p: 31.9, c: 0.0, f: 11.6, unidade: { nome: 'bife médio', g: 100 } },
  { id: 'lombo', nome: 'Lombo suíno assado', grupo: 'proteina', kcal: 210, p: 35.7, c: 0.0, f: 6.4, unidade: { nome: 'fatia', g: 80 } },
  { id: 'salmao', nome: 'Salmão grelhado', grupo: 'proteina', kcal: 229, p: 23.9, c: 0.0, f: 14.0, unidade: { nome: 'posta', g: 120 } },
  { id: 'merluza', nome: 'Merluza assada', grupo: 'proteina', kcal: 122, p: 26.6, c: 0.0, f: 0.9, unidade: { nome: 'filé médio', g: 120 } },
  { id: 'sardinha', nome: 'Sardinha em lata (drenada)', grupo: 'proteina', kcal: 208, p: 24.6, c: 0.0, f: 11.5, unidade: { nome: 'unidade', g: 30 } },
  { id: 'atumOleo', nome: 'Atum em óleo (drenado)', grupo: 'proteina', kcal: 198, p: 29.0, c: 0.0, f: 8.0, unidade: { nome: 'lata drenada', g: 120 } },
  { id: 'camarao', nome: 'Camarão cozido', grupo: 'proteina', kcal: 99, p: 24.0, c: 0.2, f: 0.3, unidade: { nome: 'colher de sopa', g: 20 } },
  { id: 'figado', nome: 'Fígado bovino grelhado', grupo: 'proteina', kcal: 225, p: 29.9, c: 4.2, f: 9.0, unidade: { nome: 'bife médio', g: 100 } },
  { id: 'peru', nome: 'Peito de peru fatiado', ultraprocessado: true, grupo: 'proteina', kcal: 110, p: 20.0, c: 3.0, f: 2.0, unidade: { nome: 'fatia', g: 15 } },
  { id: 'clara', nome: 'Clara de ovo cozida', grupo: 'proteina', kcal: 52, p: 11.0, c: 0.7, f: 0.2, unidade: { nome: 'unidade', g: 33 }, porUnidade: true, maxUnidades: 6 },
  { id: 'iogurteGrego', nome: 'Iogurte grego natural', grupo: 'laticinio', kcal: 97, p: 9.0, c: 4.0, f: 5.0, unidade: { nome: 'pote', g: 100 } },
  { id: 'iogurteProteico', nome: 'Iogurte proteico', grupo: 'laticinio', kcal: 63, p: 6.5, c: 6.0, f: 0.5, unidade: { nome: 'pote', g: 250 } },
  { id: 'leiteIntegral', nome: 'Leite integral', grupo: 'laticinio', kcal: 61, p: 3.2, c: 4.7, f: 3.3, unidade: { nome: 'copo (ml)', g: 200 } },
  { id: 'mucarela', nome: 'Queijo muçarela', grupo: 'laticinio', kcal: 330, p: 22.6, c: 3.0, f: 25.2, unidade: { nome: 'fatia', g: 15 } },
  { id: 'ricota', nome: 'Ricota', grupo: 'laticinio', kcal: 140, p: 12.6, c: 3.8, f: 8.1, unidade: { nome: 'fatia', g: 30 } },
  { id: 'requeijaoLight', nome: 'Requeijão light', grupo: 'laticinio', kcal: 180, p: 11.0, c: 3.0, f: 14.0, unidade: { nome: 'colher de sopa', g: 30 } },
  { id: 'parmesao', nome: 'Queijo parmesão ralado', grupo: 'laticinio', kcal: 453, p: 35.6, c: 1.7, f: 33.5, unidade: { nome: 'colher de sopa', g: 5 } },
  { id: 'bananaNanica', nome: 'Banana nanica', grupo: 'fruta', kcal: 92, p: 1.4, c: 23.8, f: 0.1, unidade: { nome: 'unidade', g: 100 } },
  { id: 'abacaxi', nome: 'Abacaxi', grupo: 'fruta', kcal: 48, p: 0.9, c: 12.3, f: 0.1, unidade: { nome: 'fatia', g: 75 } },
  { id: 'melancia', nome: 'Melancia', grupo: 'fruta', kcal: 33, p: 0.9, c: 8.1, f: 0.0, unidade: { nome: 'fatia', g: 200 } },
  { id: 'melao', nome: 'Melão', grupo: 'fruta', kcal: 29, p: 0.7, c: 7.5, f: 0.0, unidade: { nome: 'fatia', g: 150 } },
  { id: 'uva', nome: 'Uva', grupo: 'fruta', kcal: 53, p: 0.7, c: 13.6, f: 0.2, unidade: { nome: 'cacho pequeno', g: 100 } },
  { id: 'pera', nome: 'Pera', grupo: 'fruta', kcal: 53, p: 0.6, c: 14.0, f: 0.1, unidade: { nome: 'unidade', g: 130 } },
  { id: 'kiwi', nome: 'Kiwi', grupo: 'fruta', kcal: 51, p: 1.3, c: 11.5, f: 0.6, unidade: { nome: 'unidade', g: 75 } },
  { id: 'goiaba', nome: 'Goiaba', grupo: 'fruta', kcal: 54, p: 1.1, c: 13.0, f: 0.4, unidade: { nome: 'unidade', g: 170 } },
  { id: 'mexerica', nome: 'Mexerica / tangerina', grupo: 'fruta', kcal: 38, p: 0.8, c: 9.6, f: 0.1, unidade: { nome: 'unidade', g: 135 } },
  { id: 'mirtilo', nome: 'Mirtilo (blueberry)', grupo: 'fruta', kcal: 57, p: 0.7, c: 14.5, f: 0.3, unidade: { nome: 'xícara', g: 150 } },
  { id: 'caqui', nome: 'Caqui', grupo: 'fruta', kcal: 71, p: 0.4, c: 19.3, f: 0.1, unidade: { nome: 'unidade', g: 110 } },
  { id: 'acai', nome: 'Açaí (polpa sem açúcar)', grupo: 'fruta', kcal: 58, p: 0.8, c: 6.2, f: 3.9, unidade: { nome: 'pacote', g: 100 } },
  { id: 'amendoim', nome: 'Amendoim torrado', grupo: 'gordura', kcal: 606, p: 22.5, c: 18.7, f: 54.0, unidade: { nome: 'colher de sopa', g: 15 } },
  { id: 'caju', nome: 'Castanha de caju', grupo: 'gordura', kcal: 570, p: 18.5, c: 29.1, f: 46.3, unidade: { nome: 'unidade', g: 2.5 }, porUnidade: true, maxUnidades: 20, minUnidades: 4 },
  { id: 'nozes', nome: 'Nozes', grupo: 'gordura', kcal: 620, p: 14.0, c: 18.4, f: 59.4, unidade: { nome: 'metade', g: 5 }, porUnidade: true, maxUnidades: 10, minUnidades: 2 },
  { id: 'amendoa', nome: 'Amêndoas', grupo: 'gordura', kcal: 581, p: 18.6, c: 29.5, f: 47.3, unidade: { nome: 'unidade', g: 1.2 }, porUnidade: true, maxUnidades: 25, minUnidades: 5 },
  { id: 'chia', nome: 'Chia', grupo: 'gordura', kcal: 486, p: 16.5, c: 42.0, f: 30.7, unidade: { nome: 'colher de sopa', g: 10 } },
  { id: 'linhaca', nome: 'Linhaça', grupo: 'gordura', kcal: 495, p: 14.1, c: 43.3, f: 32.3, unidade: { nome: 'colher de sopa', g: 10 } },
  { id: 'oleoCoco', nome: 'Óleo de coco', grupo: 'gordura', kcal: 884, p: 0.0, c: 0.0, f: 100.0, unidade: { nome: 'colher de chá', g: 4 } },
  { id: 'manteiga', nome: 'Manteiga', grupo: 'gordura', kcal: 726, p: 0.4, c: 0.1, f: 82.4, unidade: { nome: 'colher de chá', g: 5 } },
  { id: 'alface', nome: 'Alface', grupo: 'vegetal', kcal: 11, p: 1.3, c: 1.7, f: 0.2, unidade: { nome: 'prato de sobremesa', g: 50 } },
  { id: 'tomate', nome: 'Tomate', grupo: 'vegetal', kcal: 15, p: 1.1, c: 3.1, f: 0.2, unidade: { nome: 'unidade', g: 100 } },
  { id: 'cenoura', nome: 'Cenoura crua', grupo: 'vegetal', kcal: 34, p: 1.3, c: 7.7, f: 0.2, unidade: { nome: 'colher de sopa ralada', g: 12 } },
  { id: 'pepino', nome: 'Pepino', grupo: 'vegetal', kcal: 10, p: 0.9, c: 2.0, f: 0.0, unidade: { nome: 'unidade', g: 100 } },
  { id: 'repolho', nome: 'Repolho cru', grupo: 'vegetal', kcal: 17, p: 0.9, c: 3.9, f: 0.1, unidade: { nome: 'colher de sopa', g: 10 } },
  { id: 'couve', nome: 'Couve manteiga crua', grupo: 'vegetal', kcal: 27, p: 2.9, c: 4.3, f: 0.5, unidade: { nome: 'folha', g: 20 } },
  { id: 'espinafre', nome: 'Espinafre', grupo: 'vegetal', kcal: 16, p: 2.0, c: 2.6, f: 0.2, unidade: { nome: 'xícara', g: 30 } },
  { id: 'brocolis', nome: 'Brócolis cozido', grupo: 'vegetal', kcal: 25, p: 2.1, c: 4.4, f: 0.5, unidade: { nome: 'ramo', g: 20 } },
  { id: 'couveFlor', nome: 'Couve-flor cozida', grupo: 'vegetal', kcal: 19, p: 1.2, c: 3.9, f: 0.3, unidade: { nome: 'ramo', g: 20 } },
  { id: 'abobrinha', nome: 'Abobrinha cozida', grupo: 'vegetal', kcal: 15, p: 1.1, c: 3.0, f: 0.2, unidade: { nome: 'colher de sopa', g: 25 } },
  { id: 'beterraba', nome: 'Beterraba cozida', grupo: 'vegetal', kcal: 32, p: 1.3, c: 7.2, f: 0.1, unidade: { nome: 'colher de sopa', g: 20 } },
  { id: 'chuchu', nome: 'Chuchu cozido', grupo: 'vegetal', kcal: 19, p: 0.4, c: 4.8, f: 0.0, unidade: { nome: 'colher de sopa', g: 25 } },
  { id: 'berinjela', nome: 'Berinjela cozida', grupo: 'vegetal', kcal: 19, p: 0.7, c: 4.5, f: 0.1, unidade: { nome: 'colher de sopa', g: 25 } },
  { id: 'vagem', nome: 'Vagem cozida', grupo: 'vegetal', kcal: 25, p: 1.5, c: 5.3, f: 0.2, unidade: { nome: 'colher de sopa', g: 20 } },
];

export const BUILTIN_COUNT = FOODS.length;
export const FOOD_BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f]));

// Alimentos cadastrados pela usuária e receitas entram na mesma lista (o array é alterado no lugar).
export function setCustomFoods(list = [], recipeFoods = []) {
  FOODS.splice(BUILTIN_COUNT);
  for (const id of Object.keys(FOOD_BY_ID)) if (id.startsWith('c_') || id.startsWith('r_')) delete FOOD_BY_ID[id];
  for (const f of list) {
    const food = { ...f, custom: true, unidade: f.unidade?.g > 0 ? f.unidade : { nome: 'porção', g: 100 } };
    FOODS.push(food);
    FOOD_BY_ID[food.id] = food;
  }
  for (const food of recipeFoods) {
    FOODS.push(food);
    FOOD_BY_ID[food.id] = food;
  }
}

export const GROUP_NAMES = {
  carb: 'Carboidratos',
  leguminosa: 'Leguminosas',
  proteina: 'Proteínas',
  laticinio: 'Laticínios e suplementos',
  fruta: 'Frutas',
  gordura: 'Gorduras',
  vegetal: 'Vegetais',
  receita: 'Receitas',
  outros: 'Outros',
};
