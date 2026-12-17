# Servidor do Nutri (conector do Claude)

Um servidor pequeno, grátis, na **sua** conta da Cloudflare (igual ao do Caixa). Ele:

- guarda uma cópia dos dados do app (o app do celular sincroniza sozinho);
- vira um **conector** no Claude: você conversa com o nutri no app do Claude e ele vê seu cardápio, seus últimos dias e muda o plano quando vocês combinarem.

Ninguém mais vê os dados. Duas senhas protegem tudo: `SYNC_SENHA` (o app usa para sincronizar) e `MCP_SEGREDO` (vai no endereço do conector).

## Instalação (uns 10 minutos)

Precisa do Node.js (https://nodejs.org, versão LTS) e de uma conta grátis da Cloudflare. Abra o Terminal (PowerShell no Windows) na pasta `servidor` do projeto:

```bash
cd Downloads/app-nutricao-main/servidor
npm install
npx wrangler login
```

Crie o banco e copie o `database_id` que aparecer para o `wrangler.toml`, no lugar de `COLE-AQUI-O-ID-DO-SEU-BANCO`:

```bash
npx wrangler d1 create nutri
npm run banco
```

Crie as duas senhas (invente; a do conector pode ser bem longa, ninguém precisa decorar):

```bash
npx wrangler secret put SYNC_SENHA
npx wrangler secret put MCP_SEGREDO
```

Publique:

```bash
npx wrangler deploy
```

Ele mostra o endereço, algo como `https://nutri.seu-nome.workers.dev`.

## Ligar o app

No app do celular: **Perfil → Conectar ao Claude**, cole o endereço e a `SYNC_SENHA`. Pronto: a cada mudança o app manda os dados, e quando você abre o app ele traz o que o Claude mudou.

## Ligar o Claude

1. No Claude: **Configurações → Conectores → Adicionar conector personalizado**.
2. Nome: `Nutri`. Endereço: `https://nutri.seu-nome.workers.dev/mcp/SEU-MCP_SEGREDO`.
3. Crie um projeto **Nutri de bolso** e cole nas instruções o texto de `instrucoes-projeto.md`. Toda conversa aberta ali já começa com o nutri.

O endereço do conector funciona como senha. Se vazar, rode `npx wrangler secret put MCP_SEGREDO` com outro valor e troque o endereço no Claude.

## Outras pessoas usando o seu servidor

Qualquer pessoa que instalar o app (APK, site ou iPhone) pode tocar em 👤 → Conexões → "Conectar meu nutri à IA". O app cria a conta dela neste servidor (`/api/entrar`), com senha e endereço de conector próprios, e manda só um resumo dos dados (js/privacidade.js). A dona vê quem usa em Conexões → "Pessoas usando o nutri", pode tirar alguém e fechar para pessoas novas.

Limites para o plano grátis não estourar (em `LIMITES`, no worker.js): 3 contas novas por IP por dia, 100 por dia no total, 1000 no máximo e 3000 pedidos por conta por dia. Contas sem uso por 90 dias são apagadas pelo cron diário.

Para ligar isso num servidor que já existia, crie as tabelas novas e publique de novo:

```
npx wrangler d1 execute nutri --remote --file=schema.sql
npx wrangler deploy
```

## Outras IAs

O conector é MCP, então o mesmo endereço funciona no Claude, no ChatGPT (Modo desenvolvedor, planos pagos, pelo site) e no Le Chat da Mistral (grátis), sempre com "sem autenticação". O passo a passo de cada uma está no app, em Conexões → Seu nutri na IA.

## O que o nutri consegue fazer pelo conector

Ver a situação (perfil, metas, cardápio de hoje, últimos 7 dias, anotações), ver o cardápio de qualquer dia, tirar ou voltar alimentos, desligar refeições, fixar um alimento numa refeição, ajustar objetivo e proteína, registrar água e peso e anotar o que vale lembrar. Tudo pode ser desfeito em Perfil no app.

## Testar no computador

```bash
printf 'SYNC_SENHA=teste\nMCP_SEGREDO=teste\n' > .dev.vars
npx wrangler d1 execute nutri --local --file=schema.sql
npx wrangler dev
```

## Login com e-mail e senha (cópia trancada na nuvem)

Qualquer pessoa que usa o app pode criar um login em 👤 → Backup e app. O app tranca a cópia no
próprio celular (a chave sai da senha ou do código de recuperação), então o servidor guarda só o
e-mail e um arquivo embaralhado. Código em `src/nuvem.js`, tabelas `nuvem_*` no `schema.sql`.

Para o "Esqueci a senha" mandar o e-mail (grátis, até 300 por dia):

1. Crie uma conta grátis em brevo.com e confirme o e-mail remetente (Senders → Add a sender).
2. Em SMTP & API → API Keys, gere uma chave.
3. Grave os dois segredos (digite quando o wrangler pedir, sem `echo`):
   `npx wrangler secret put BREVO_CHAVE` e `npx wrangler secret put EMAIL_REMETENTE`.
4. Rode o schema de novo e publique: `npx wrangler d1 execute nutri --remote --file=schema.sql` e `npx wrangler deploy`.

Sem o Brevo, o login funciona; só o "Esqueci a senha" avisa que o envio de e-mail não está ligado.

## Dados de quem conecta o nutri à IA (cofre)

De cada pessoa que conecta o nutri pelo app, o servidor guarda só o necessário para a IA conversar
com o app e mudar o plano (`js/privacidade.js`), e grava isso **trancado** (`src/cofre.js`): a chave
de cada pessoa só abre com a senha do app dela ou com o endereço do conector dela, e o servidor
guarda só o hash dos dois. No banco, só o nome fica legível. A dona só liga/desliga "Aceitar
pessoas novas"; a lista de quem usa não sai do servidor.

Ao atualizar: rode o schema de novo (cria a tabela `contas_chaves`) e publique:
`npx wrangler d1 execute nutri --remote --file=schema.sql` e `npx wrangler deploy`.
Contas criadas antes do cofre são trancadas sozinhas na primeira vez que o app da pessoa sincroniza.
