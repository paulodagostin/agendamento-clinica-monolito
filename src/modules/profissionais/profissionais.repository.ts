import type { DatabaseSync } from 'node:sqlite';
import type { Profissional } from './profissional.entity.ts';

/** Somente o modulo profissionais acessa a tabela profissionais. */
export class ProfissionaisRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) { this.db = db; }

  buscarPorId(id: number): Profissional | undefined {
    return this.db.prepare('SELECT id, nome, especialidade FROM profissionais WHERE id = ?').get(id) as Profissional | undefined;
  }
}
