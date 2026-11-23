import { ErroHttp } from '../../shared/erros.ts';
import { logEtapa } from '../../shared/logs.ts';
import { ProfissionaisRepository } from './profissionais.repository.ts';

export class ProfissionaisService {
  private readonly repo: ProfissionaisRepository;

  constructor(repo: ProfissionaisRepository) { this.repo = repo; }

  verificarCadastro(id: number, traceId: string): void {
    logEtapa(traceId, 'ProfissionaisService.verificarCadastro()');
    if (!this.repo.buscarPorId(id)) throw new ErroHttp(404, 'Profissional nao encontrado.');
  }
}
