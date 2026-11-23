import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { montarAplicacao } from './app.module.ts';
import { responderJson } from './shared/http.ts';
import { ErroHttp } from './shared/erros.ts';
import { logEtapa } from './shared/logs.ts';

/** PONTO UNICO DE ENTRADA: nao existem outros servidores por modulo. */
const app = montarAplicacao();
const porta = Number(process.env.PORT || 3000);

const servidor = createServer(async (req, res) => {
  const traceId = randomUUID().slice(0, 8);
  logEtapa(traceId, `${req.method} ${req.url}`);
  try {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    if (req.method === 'GET' && pathname === '/') {
      responderJson(res, 200, {
        projeto: 'Agendamento em clinica - monolito modular',
        rotas: ['GET /horarios', 'GET /consultas', 'POST /consultas'],
      });
    } else if (req.method === 'GET' && pathname === '/horarios') {
      responderJson(res, 200, { horarios: app.agendaService.listarDisponiveis() });
    } else if (req.method === 'GET' && pathname === '/consultas') {
      app.consultasController.listar(res);
    } else if (req.method === 'POST' && pathname === '/consultas') {
      await app.consultasController.criar(req, res, traceId);
    } else {
      responderJson(res, 404, { erro: 'Rota nao encontrada.' });
    }
  } catch (erro) {
    const status = erro instanceof ErroHttp ? erro.status : 500;
    const mensagem = erro instanceof Error ? erro.message : 'Erro desconhecido.';
    responderJson(res, status, { erro: mensagem, traceId });
    logEtapa(traceId, `Resposta ${status}: ${mensagem}`);
  }
});

servidor.listen(porta, () => {
  console.log(`\nClinica funcionando em http://localhost:${porta}`);
  console.log('Rotas: GET /horarios | GET /consultas | POST /consultas\n');
});

process.on('SIGINT', () => {
  app.db.close();
  servidor.close(() => process.exit(0));
});
