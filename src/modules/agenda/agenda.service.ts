import { ErroHttp } from '../../shared/erros.ts';
import { logEtapa } from '../../shared/logs.ts';
import { AgendaRepository } from './agenda.repository.ts';
import type { Horario } from './horario.entity.ts';

/** As consultas chamam apenas este service, nunca AgendaRepository. */
export class AgendaService {
  private readonly repo: AgendaRepository;

  constructor(repo: AgendaRepository) { this.repo = repo; }

  listarDisponiveis(): Horario[] {
    return this.repo.listarDisponiveis();
  }

  reservar(horarioId: number, profissionalId: number, traceId: string): void {
    logEtapa(traceId, 'AgendaService.reservar() -> UPDATE horarios');
    if (!this.repo.reservar(horarioId, profissionalId)) {
      throw new ErroHttp(409, 'Horario indisponivel ou nao pertence ao profissional.');
    }
  }
}
