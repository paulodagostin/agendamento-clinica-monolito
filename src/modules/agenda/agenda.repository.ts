import type { DatabaseSync } from 'node:sqlite';
import type { Horario } from './horario.entity.ts';

/** So este repositorio le e escreve a tabela horarios. */
export class AgendaRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) { this.db = db; }

  listarDisponiveis(): Horario[] {
    return this.db.prepare(`
      SELECT id, profissional_id, data_hora, reservado
      FROM horarios WHERE reservado = 0 ORDER BY data_hora, id
    `).all() as unknown as Horario[];
  }

  reservar(horarioId: number, profissionalId: number): boolean {
    const resultado = this.db.prepare(`
      UPDATE horarios SET reservado = 1
      WHERE id = ? AND profissional_id = ? AND reservado = 0
    `).run(horarioId, profissionalId);
    return resultado.changes === 1;
  }
}
