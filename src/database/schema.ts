import type { DatabaseSync } from 'node:sqlite';

/** Um banco fisico; cada repositorio acessa SOMENTE a tabela do proprio modulo. */
export function prepararTabelas(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS pacientes (
      id INTEGER PRIMARY KEY, nome TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS profissionais (
      id INTEGER PRIMARY KEY, nome TEXT NOT NULL, especialidade TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS horarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profissional_id INTEGER NOT NULL REFERENCES profissionais(id),
      data_hora TEXT NOT NULL,
      reservado INTEGER NOT NULL DEFAULT 0,
      UNIQUE(profissional_id, data_hora)
    );
    CREATE TABLE IF NOT EXISTS consultas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL REFERENCES pacientes(id),
      profissional_id INTEGER NOT NULL REFERENCES profissionais(id),
      horario_id INTEGER NOT NULL UNIQUE REFERENCES horarios(id),
      status TEXT NOT NULL
    );
  `);
}

function dataLocal(diasDepois: number, hora: number): string {
  const data = new Date();
  data.setDate(data.getDate() + diasDepois);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}T${String(hora).padStart(2, '0')}:00:00`;
}

/** Dados ficticios para testar sem formularios ou autenticar usuarios. */
export function popularExemplos(db: DatabaseSync): void {
  db.prepare('INSERT OR IGNORE INTO pacientes (id, nome) VALUES (?, ?)').run(1, 'Maria Silva');
  db.prepare('INSERT OR IGNORE INTO pacientes (id, nome) VALUES (?, ?)').run(2, 'Joao Souza');
  db.prepare('INSERT OR IGNORE INTO profissionais (id, nome, especialidade) VALUES (?, ?, ?)')
    .run(1, 'Dra. Ana Costa', 'Clinica geral');
  db.prepare('INSERT OR IGNORE INTO profissionais (id, nome, especialidade) VALUES (?, ?, ?)')
    .run(2, 'Dr. Pedro Lima', 'Dermatologia');
  const inserirHorario = db.prepare('INSERT OR IGNORE INTO horarios (profissional_id, data_hora) VALUES (?, ?)');
  inserirHorario.run(1, dataLocal(1, 10));
  inserirHorario.run(1, dataLocal(1, 14));
  inserirHorario.run(2, dataLocal(2, 9));
}
