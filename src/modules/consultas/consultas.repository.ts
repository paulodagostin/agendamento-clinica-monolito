import type { DatabaseSync } from 'node:sqlite';
import type { Consulta } from './consulta.entity.ts';

/** Somente o modulo consultas acessa a tabela consultas. */
export class ConsultasRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) { this.db = db; }

  criar(pacienteId: number, profissionalId: number, horarioId: number): Consulta {
    const resultado = this.db.prepare(`
      INSERT INTO consultas (paciente_id, profissional_id, horario_id, status)
      VALUES (?, ?, ?, 'agendada')
    `).run(pacienteId, profissionalId, horarioId);
    const id = Number(resultado.lastInsertRowid);
    return this.db.prepare('SELECT * FROM consultas WHERE id = ?').get(id) as Consulta;
  }

  listar(): Consulta[] {
    return this.db.prepare('SELECT * FROM consultas ORDER BY id').all() as unknown as Consulta[];
  }
}
