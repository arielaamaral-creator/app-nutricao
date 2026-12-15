# Nutri de Bolso

## Acervo pessoal

Abra **Plano → Receitas → Meu livro** para acessar as 1.468 fichas em oito categorias. A aba **Todas** inclui também as oito receitas originais do aplicativo e suas receitas cadastradas. A estrela guarda favoritas. A numeração identifica versões de mesmo nome e acompanha o PDF. Há fichas sem preparo completo e valores estimados.

O PDF e as fichas fazem parte dos arquivos do projeto. Quem tiver acesso ao código ou ao site pode consultá-los. Para manter o uso pessoal, confira a visibilidade dos dois antes de publicar. Leia [Como atualizar o GitHub](ATUALIZAR-GITHUB.md).

Os dados de perfil continuam separados do acervo. Os favoritos ficam nos dados pessoais. O app ignora cópias do livro com os mesmos identificadores e mantém outras receitas importadas. Em **Cardápio e importações**, é possível escolher entre apenas receber sugestões ou incluir receitas em até três refeições do dia. Uma preferência já salva continua valendo.


App web (PWA) para uso pessoal. Funciona no navegador do celular, pode ser instalado na tela inicial e abre sem internet.

## O que faz

- **Perfil:** sexo, data de nascimento, altura, nível de atividade e objetivo.
- **Alimentos:** tabela com mais de 100 alimentos (TACO), busca por nome e grupo, marcar o que você não come e cadastrar alimentos próprios a partir do rótulo.
- **Avaliação:** peso, dobras cutâneas (Jackson-Pollock 3 ou 7) e circunferências. Calcula % de gordura, massa magra e gorda, IMC, cintura/quadril, cintura/altura, metabolismo basal e gasto total do dia, e define a meta de calorias e macros.
- **Hoje:** cardápio do dia com 5 refeições em medidas caseiras, rodízio de alimentos e trocas equivalentes. Escolha dia normal, de treino ou de descanso, e marque cada refeição como feita, pulada ou feita fora: o app redistribui o que falta entre as próximas.
- **Água, sono e estresse:** registro rápido no Hoje, com meta de água de 35 ml/kg.
- **Diário:** busque na tabela do app ou no [Open Food Facts](https://br.openfoodfacts.org) (base aberta de produtos), leia o código de barras com a câmera ou cadastre pela embalagem. Também lança bebidas ou só calorias. Desconta das próximas refeições.
- **Receitas:** receitas prontas e as suas (ingredientes + rendimento). Viram opção nas refeições, com porções calculadas.
- **Atividade:** registre treinos e passos; metade das calorias do treino volta para a meta do dia. Conecta ao Strava (o Zepp do Amazfit envia os treinos para lá) para importar sozinho.
- **Nutri de bolso:** mensagens com base nos seus registros (adesão, extras, álcool, água, sono, peso, constância), com tom gentil ou firme, e consolo nos dias sem ânimo.
- **Meu plano:** monte suas refeições com várias opções cada (por exemplo, o plano da sua nutricionista) e use no lugar do cardápio automático.
- **Lista de compras:** soma o cardápio dos próximos 7 dias, com arroz, feijão e carnes em peso cru. Dá para marcar e copiar.
- **Vou comer fora:** dicas por situação (bar, churrasco, restaurante, delivery, festa, doce, viagem).
- **Evolução:** check-in semanal, constância (semanas com check-in no ano), conquistas, relatório do mês e gráficos de peso, % de gordura, massa magra e cintura.
- **Modo exemplo:** no Perfil (ou no Hoje vazio), carrega dados fictícios para conhecer o app. Seus dados ficam guardados e voltam ao sair.
- **Backup:** os dados ficam só no aparelho (localStorage). Baixe um arquivo de backup no Perfil para guardar ou passar para outro celular.

## Fórmulas

| O quê | Fórmula |
| --- | --- |
| Densidade corporal | Jackson & Pollock (1978, homens) e Jackson, Pollock & Ward (1980, mulheres), 3 ou 7 dobras |
| % de gordura | Siri (1961): 495 / densidade − 450 |
| % de gordura sem dobras | Método da Marinha dos EUA (pescoço, cintura, quadril, altura) |
| Metabolismo basal | Katch-McArdle (370 + 21,6 × massa magra) quando há % de gordura; senão Mifflin-St Jeor |
| Gasto total | Metabolismo basal × fator de atividade (1,2 a 1,9) |
| Meta | Perder: 80% do gasto; manter: 100%; ganhar: 110%. Nunca abaixo do basal. Treino: +150 kcal; descanso: −150 kcal |
| Macros | Proteína 1,6 a 2,0 g/kg, gordura 0,8 a 1,0 g/kg, carboidrato completa as calorias |

Leitor de código de barras: leitor nativo do navegador quando existe, senão [ZXing](https://github.com/zxing-js/library) (Apache 2.0, em `vendor/zxing`). A câmera só funciona em https (GitHub Pages) ou localhost.

Alimentos: valores aproximados da Tabela TACO (Unicamp) e da USDA quando o alimento não está na TACO (`js/foods.js`).

São estimativas para acompanhar a evolução e não substituem uma nutricionista.

## Rodar no computador

```bash
npm start      # abre em http://localhost:8080
npm test       # testes dos cálculos e do cardápio (Node 18+)
```

Não há etapa de build: são arquivos estáticos (`index.html`, `styles.css`, `js/`). Qualquer hospedagem estática serve (GitHub Pages, Netlify, Vercel, Cloudflare Pages). Ao publicar uma nova versão, aumente `CACHE` em `sw.js`.

## Nutri de bolso que conversa

- **No app do Claude, com conector (recomendado):** a pasta `servidor/` tem um servidor grátis para a sua conta da Cloudflare. O app sincroniza com ele e o Claude conversa como nutricionista, vê seu cardápio e muda o plano direto. Passo a passo em [servidor/README.md](servidor/README.md).

- **Sem custo (padrão):** em Hoje → "Conversar com o nutri", o botão *Copiar meus dados* copia um resumo (metas, últimos 7 dias, cardápio, anotações, lista de alimentos) com instruções. Cole numa conversa no app do Claude. Quando combinarem mudanças, o Claude gera um bloco ```ajuste``` em JSON; cole no app e toque em *Aplicar* em cada mudança.
- **Opcional, pago por uso:** com uma chave da Anthropic (Perfil), o chat roda dentro do app (Claude Opus 5.5, com fallback do servidor em caso de recusa). A chave fica só no aparelho e não vai no backup. SDK oficial empacotado em `vendor/anthropic/`.
- Mudanças possíveis: tirar/voltar alimentos, desligar/religar refeições (as calorias vão para as outras), fixar um alimento num componente, ajustar objetivo e proteína (1,2 a 2,4 g/kg), anotar preferências. Tudo pode ser desfeito em Perfil.
