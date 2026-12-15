# Como atualizar o Nutri de Bolso

## Antes de enviar

O projeto contém o livro completo em `js/acervo.js` e `Meu-livro-de-receitas.pdf`. Se o repositório ou site for público, outras pessoas poderão obter as receitas. Para uso exclusivamente pessoal, utilize a cópia HTML local ou mantenha o acesso ao repositório e à hospedagem restrito. Um repositório privado, por si só, não garante a privacidade do site publicado.

O pacote contém o código completo do projeto enviado. A versão Android continua apontando para o endereço configurado em `android-app/capacitor.config.json`. Atualizar outro endereço não muda o conteúdo que esse aplicativo abre.

## Atualização do repositório existente

1. No app atual, faça uma cópia dos dados em **Perfil → Backup**. Guarde esse arquivo fora da pasta do projeto.
2. Extraia o ZIP em uma pasta temporária. O arquivo `index.html` fica na raiz, ao lado de `js`, `themes`, `sw.js`, `acervo.css` e do PDF.
3. No GitHub Desktop, abra a cópia local do repositório `app-nutricao` e atualize-a com as alterações remotas. Se existirem alterações locais, salve-as antes de continuar.
4. Crie uma branch para revisar a atualização. Copie o conteúdo extraído para a raiz do repositório, mesclando as pastas. Preserve a pasta `.git`. Se o projeto tiver mudado desde o envio do ZIP, compare as diferenças antes de substituir arquivos.
5. Confira a lista de mudanças. Inclua o PDF, a folha de estilos do acervo e o arquivo `js/acervo.js`. Mantenha backups pessoais, tokens e chaves fora do envio. Faça o commit na branch e envie-a ao GitHub. Confira a visibilidade antes de integrar a alteração à branch que publica o site.
6. Se utilizar o conector opcional de nutrição, atualize o serviço da pasta `servidor` seguindo seu próprio README para que ele também consulte o acervo.

## Conferência

Com Node.js instalado, execute `npm test` e depois `npm start` na pasta do projeto. Abra o endereço local informado no terminal e entre em **Plano → Receitas**. Selecione **Meu livro** e confira 1.468 receitas. Filtre por **Saladas** para ver 73 fichas. Toque na estrela de uma delas e confira **Favoritas**.

No site atualizado, aguarde a primeira abertura com internet para carregar os arquivos de uso offline. As fichas funcionam sem importar JSON. Os registros do HTML local e do site usam espaços de armazenamento separados. Use o backup para transferir dados entre eles, lembrando que a restauração substitui os dados de destino.
