import { ErroHttp } from '../../shared/erros.ts';
import { logEtapa } from '../../shared/logs.ts';
import { PacientesRepository } from './pacientes.repository.ts';

/** Interface publica para outros modulos: nao expomos a tabela. */
export class PacientesService {
  private readonly repo: PacientesRepository;

  constructor(repo: PacientesRepository) { this.repo = repo; }

  verificarCadastro(id: number, traceId: string): void {
    logEtapa(traceId, 'PacientesService.verificarCadastro()');
    if (!this.repo.buscarPorId(id)) throw new ErroHttp(404, 'Paciente nao encontrado.');
  }
}
