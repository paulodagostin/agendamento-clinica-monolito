/** Erro de negocio com codigo HTTP, compartilhado por todos os modulos. */
export class ErroHttp extends Error {
  readonly status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.name = 'ErroHttp';
    this.status = status;
  }
}
