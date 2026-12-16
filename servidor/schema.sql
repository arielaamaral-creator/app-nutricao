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
CREATE INDEX IF NOT EXISTS ops_conta_conta ON ops_conta (conta, criado_em);
