import { criarConexaoUnica } from './database/connection.ts';
import { prepararTabelas, popularExemplos } from './database/schema.ts';
import { PacientesRepository } from './modules/pacientes/pacientes.repository.ts';
import { PacientesService } from './modules/pacientes/pacientes.service.ts';
import { ProfissionaisRepository } from './modules/profissionais/profissionais.repository.ts';
import { ProfissionaisService } from './modules/profissionais/profissionais.service.ts';
import { AgendaRepository } from './modules/agenda/agenda.repository.ts';
import { AgendaService } from './modules/agenda/agenda.service.ts';
import { ConsultasRepository } from './modules/consultas/consultas.repository.ts';
import { ConsultasService } from './modules/consultas/consultas.service.ts';
import { ConsultasController } from './modules/consultas/consultas.controller.ts';
import { NotificacoesService } from './modules/notificacoes/notificacoes.service.ts';

/** Montagem do monolito: todos os modulos em um unico processo. */
export function montarAplicacao() {
  const db = criarConexaoUnica();  // unica instancia e unica conexao
  prepararTabelas(db);
  popularExemplos(db);

  const pacientesService = new PacientesService(new PacientesRepository(db));
  const profissionaisService = new ProfissionaisService(new ProfissionaisRepository(db));
  const agendaService = new AgendaService(new AgendaRepository(db));
  const notificacoesService = new NotificacoesService();
  const consultasRepo = new ConsultasRepository(db);
  const consultasService = new ConsultasService(
    db, pacientesService, profissionaisService, agendaService,
    notificacoesService, consultasRepo,
  );
  const consultasController = new ConsultasController(consultasService);
  return { db, agendaService, consultasController };
}
