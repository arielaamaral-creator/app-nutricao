-- Um único estado (os dados do app) e a fila de mudanças feitas pelo Claude.
CREATE TABLE IF NOT EXISTS estado (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  json TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ops (
  id TEXT PRIMARY KEY,
  criado_em TEXT NOT NULL,
  json TEXT NOT NULL
);

-- Pessoas convidadas pela dona do servidor. Guardam só o mínimo (js/privacidade.js), e contas
-- sem uso por 90 dias são apagadas sozinhas (cron no wrangler.toml).
-- Pessoas convidadas pela dona do servidor. O convite é um link fixo: vale para quantas
-- pessoas ela mandar, até ela trocar o link (o antigo para de funcionar; quem já entrou continua).
CREATE TABLE IF NOT EXISTS convites (
  codigo TEXT PRIMARY KEY,
  criado_em TEXT NOT NULL,
  ativo INTEGER NOT NULL DEFAULT 1,
  usos INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS contas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  mcp TEXT NOT NULL UNIQUE,
  criada_em TEXT NOT NULL,
  visto_em TEXT
);
CREATE TABLE IF NOT EXISTS estado_conta (
  conta TEXT PRIMARY KEY,
  json TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ops_conta (
  id TEXT PRIMARY KEY,
  conta TEXT NOT NULL,
  criado_em TEXT NOT NULL,
  json TEXT NOT NULL
);
-- Chave do cofre de cada pessoa (servidor/src/cofre.js), embrulhada pela senha do app dela e
-- pelo segredo do conector dela. O servidor não guarda nenhum dos dois, então não abre sozinho.
-- contas.mcp guarda "h:" + hash do segredo do conector.
CREATE TABLE IF NOT EXISTS contas_chaves (
  conta TEXT PRIMARY KEY,
  chave_token TEXT NOT NULL,
  chave_mcp TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ops_conta_conta ON ops_conta (conta, criado_em);

-- Conta com e-mail e senha para guardar a cópia dos dados (servidor/src/nuvem.js).
-- Os dados chegam trancados pelo app: o servidor não tem a senha nem consegue abrir o arquivo.
CREATE TABLE IF NOT EXISTS nuvem_contas (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  sal TEXT NOT NULL,
  prova_hash TEXT NOT NULL,
  chave_senha TEXT NOT NULL,
  chave_codigo TEXT NOT NULL,
  criada_em TEXT NOT NULL,
  visto_em TEXT,
  falhas INTEGER NOT NULL DEFAULT 0,
  bloqueio_ate TEXT
);
CREATE TABLE IF NOT EXISTS nuvem_sessoes (
  token_hash TEXT PRIMARY KEY,
  conta TEXT NOT NULL,
  criada_em TEXT NOT NULL,
  usada_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS nuvem_sessoes_conta ON nuvem_sessoes (conta);
CREATE TABLE IF NOT EXISTS nuvem_links (
  token_hash TEXT PRIMARY KEY,
  conta TEXT NOT NULL,
  criado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS nuvem_backup (
  conta TEXT PRIMARY KEY,
  atualizado_em TEXT NOT NULL,
  tamanho INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS nuvem_partes (
  conta TEXT NOT NULL,
  n INTEGER NOT NULL,
  dados TEXT NOT NULL,
  PRIMARY KEY (conta, n)
);

-- Contadores diários contra abuso (contas novas por IP e por dia, pedidos por conta) e configurações.
CREATE TABLE IF NOT EXISTS limites (
  chave TEXT PRIMARY KEY,
  dia TEXT NOT NULL,
  n INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS config (
  chave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);

-- "Minha casa": pessoas que moram juntas dividem os pratos do cardápio (servidor/src/casa.js).
-- Guarda só nome, o que cada um não come, os pratos dos próximos dias e as porções das refeições da casa.
CREATE TABLE IF NOT EXISTS casas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  chave_hash TEXT NOT NULL,
  cardapio TEXT NOT NULL DEFAULT '{}',
  criada_em TEXT NOT NULL,
  visto_em TEXT
);
CREATE TABLE IF NOT EXISTS casa_membros (
  id TEXT PRIMARY KEY,
  casa TEXT NOT NULL,
  nome TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  nao_come TEXT NOT NULL DEFAULT '[]',
  porcoes TEXT NOT NULL DEFAULT '{}',
  criado_em TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS casa_membros_casa ON casa_membros (casa);
