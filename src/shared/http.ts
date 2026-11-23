import type { IncomingMessage, ServerResponse } from 'node:http';
import { ErroHttp } from './erros.ts';

export function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(dados, null, 2));
}

export async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  let corpo = '';
  for await (const parte of req) {
    corpo += parte.toString();
    if (corpo.length > 10_000) throw new ErroHttp(413, 'Corpo da requisicao muito grande.');
  }
  try {
    const dados: unknown = JSON.parse(corpo);
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
      throw new ErroHttp(400, 'Envie um objeto JSON.');
    }
    return dados as Record<string, unknown>;
  } catch (erro) {
    if (erro instanceof ErroHttp) throw erro;
    throw new ErroHttp(400, 'JSON invalido.');
  }
}

export function validarId(valor: unknown, campo: string): number {
  if (!Number.isSafeInteger(valor) || (valor as number) <= 0) {
    throw new ErroHttp(400, `O campo ${campo} deve ser um numero inteiro positivo.`);
  }
  return valor as number;
}
