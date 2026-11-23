import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

/** Um banco SQLite, uma conexao compartilhada por todos os modulos. */
export function criarConexaoUnica(): DatabaseSync {
  mkdirSync('data', { recursive: true });
  const db = new DatabaseSync(join('data', 'clinica.sqlite'));
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('PRAGMA busy_timeout = 5000');
  return db;
}
