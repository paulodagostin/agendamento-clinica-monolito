import type { DatabaseSync } from 'node:sqlite';
import { logEtapa } from '../../shared/logs.ts';
import { PacientesService } from '../pacientes/pacientes.service.ts';
import { ProfissionaisService } from '../profissionais/profissionais.service.ts';
import { AgendaService } from '../agenda/agenda.service.ts';
import { NotificacoesService } from '../notificacoes/notificacoes.service.ts';
import { ConsultasRepository } from './consultas.repository.ts';
import type { Consulta } from './consulta.entity.ts';

export interface CriarConsultaDto {
  pacienteId: number;
  profissionalId: number;
  horarioId: number;
  simularFalha?: boolean;
}

export class ConsultasService {
  private readonly db: DatabaseSync;
  private readonly pacientesService: PacientesService;
  private readonly profissionaisService: ProfissionaisService;
  private readonly agendaService: AgendaService;
  private readonly notificacoesService: NotificacoesService;
  private readonly consultasRepo: ConsultasRepository;

  constructor(
    db: DatabaseSync,
    pacientesService: PacientesService,
    profissionaisService: ProfissionaisService,
    agendaService: AgendaService,
    notificacoesService: NotificacoesService,
    consultasRepo: ConsultasRepository,
  ) {
    this.db = db;
    this.pacientesService = pacientesService;
    this.profissionaisService = profissionaisService;
    this.agendaService = agendaService;
    this.notificacoesService = notificacoesService;
    this.consultasRepo = consultasRepo;
  }

  criar(dto: CriarConsultaDto, traceId: string): Consulta {
    logEtapa(traceId, 'ConsultasService.criar()');
    this.pacientesService.verificarCadastro(dto.pacienteId, traceId);
    this.profissionaisService.verificarCadastro(dto.profissionalId, traceId);

    // PROVA 1: uma transacao para 2 modulos: agenda E consultas.
    // Os repositorios usam A MESMA conexao SQLite (injetada em app.module.ts).
    this.db.exec('BEGIN IMMEDIATE');
    let consulta: Consulta;
    try {
      logEtapa(traceId, 'BEGIN TRANSACTION');
      this.agendaService.reservar(dto.horarioId, dto.profissionalId, traceId);
      consulta = this.consultasRepo.criar(dto.pacienteId, dto.profissionalId, dto.horarioId);
      logEtapa(traceId, 'ConsultasRepository.criar() -> INSERT consultas');

      // Somente para demonstrar rollback durante a apresentacao.
      if (dto.simularFalha === true) throw new Error('Falha simulada apos gravar agenda e consulta.');

      this.db.exec('COMMIT');
      logEtapa(traceId, 'COMMIT: agenda e consulta confirmadas');
    } catch (erro) {
      this.db.exec('ROLLBACK');
      logEtapa(traceId, 'ROLLBACK: agenda e consulta desfeitas');
      throw erro;
    }

    // Notificacao apenas DEPOIS do commit, para nao avisar sobre consulta cancelada.
    this.notificacoesService.avisarPaciente(consulta.id, traceId);
    return consulta;
  }

  listar(): Consulta[] {
    return this.consultasRepo.listar();
  }
}
