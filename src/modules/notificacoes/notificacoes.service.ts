import { logEtapa } from '../../shared/logs.ts';

/** Sem tabela nem servico externo; facil de separar no futuro. */
export class NotificacoesService {
  avisarPaciente(consultaId: number, traceId: string): void {
    logEtapa(traceId, `NotificacoesService.avisarPaciente() -> consulta #${consultaId} confirmada`);
  }
}
