# Base brasileira de alimentos (data/alimentos-br.json)

Alimentos genéricos (sem marca), grátis, usados na busca do app:

- **TACO 4ª ed.** (NEPA/Unicamp, 2011) — JSON de github.com/marcelosanto/tabela_taco (`TACO.json`).
- **Tabela de Composição Nutricional dos Alimentos Consumidos no Brasil** (IBGE, POF 2008-2009), Tabela 1
  (energia, macronutrientes e fibra por 100 g) — PDF `liv50002.pdf`.

Como gerar de novo:

```sh
pdftotext -layout liv50002.pdf pof.txt
python3 pof.py pof.txt pof.json
python3 build.py TACO.json pof.json ../../data/alimentos-br.json
```

Formato de cada linha: `[id, nome, categoria, kcal, proteína, carboidrato, gordura, fibra, palavras-extras?]`
(ids `t…` = TACO, `i<código>_<preparo>` = IBGE). As medidas caseiras ficam em `js/medidas.js`.
