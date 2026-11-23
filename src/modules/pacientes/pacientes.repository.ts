import type { DatabaseSync } from 'node:sqlite';
import type { Paciente } from './paciente.entity.ts';

/** Somente o modulo pacientes acessa a tabela pacientes. */
export class PacientesRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) { this.db = db; }

  buscarPorId(id: number): Paciente | undefined {
    return this.db.prepare('SELECT id, nome FROM pacientes WHERE id = ?').get(id) as Paciente | undefined;
  }
}
