/** Mesmo identificador acompanha a requisicao de ponta a ponta. */
export function logEtapa(traceId: string, mensagem: string): void {
  console.log(`[trace:${traceId}] ${mensagem}`);
}
