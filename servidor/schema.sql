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
