import type { IncomingMessage, ServerResponse } from 'node:http';
import { logEtapa } from '../../shared/logs.ts';
import { lerJson, responderJson, validarId } from '../../shared/http.ts';
import { ConsultasService } from './consultas.service.ts';

/** Unica porta HTTP para criar uma consulta. */
export class ConsultasController {
  private readonly service: ConsultasService;

  constructor(service: ConsultasService) { this.service = service; }

  async criar(req: IncomingMessage, res: ServerResponse, traceId: string): Promise<void> {
    logEtapa(traceId, 'ConsultasController.criar()');
    const corpo = await lerJson(req);
    const consulta = this.service.criar({
      pacienteId: validarId(corpo.pacienteId, 'pacienteId'),
      profissionalId: validarId(corpo.profissionalId, 'profissionalId'),
      horarioId: validarId(corpo.horarioId, 'horarioId'),
      simularFalha: corpo.simularFalha === true,
    }, traceId);
    responderJson(res, 201, { mensagem: 'Consulta agendada!', consulta });
  }

  listar(res: ServerResponse): void {
    responderJson(res, 200, { consultas: this.service.listar() });
  }
}
