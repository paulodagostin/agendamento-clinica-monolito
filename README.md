# Agendamento em Clinica — Monolito Modular

Projeto pratico de Arquitetura Monolitica. **Sistema escolhido:** agendamento em clinica (mais simples para demonstrar sem pagamentos). A aplicacao e pequena, mas funcional.

## O que foi entregue

1. Estrutura real de codigo com 5 modulos: `pacientes`, `profissionais`, `agenda`, `consultas`, `notificacoes`.
2. Diagrama em `docs/diagrama.svg` (versao editavel em `docs/diagrama.mmd`).
3. Caminho da requisicao: controller -> services -> repositorios -> notificacao.
4. Prova de transacao unica, um comando de execucao e logs para debug.

## Como iniciar (um unico comando)

Requisito: **Node.js 22.13 ou mais recente**. Nao precisa instalar pacotes do npm: usamos somente recursos nativos do Node, incluindo SQLite.

No terminal, dentro da pasta `agendamento-clinica`:

```bash
npm run start
```

Servidor: `http://localhost:3000`. A base `data/clinica.sqlite` sera criada automaticamente, com pacientes, profissionais e horarios de exemplo.

> Observacao: a API `node:sqlite` pode emitir um aviso de recurso experimental em algumas versoes do Node; isso nao impede a demonstracao. Para VS Code, use Node 22.13+.

## Teste rapido

No navegador, acesse:

- http://localhost:3000/horarios — horarios livres (use o `id` exibido)
- http://localhost:3000/consultas — consultas existentes

No **segundo terminal**, dentro da pasta do projeto, crie uma consulta (substitua `horarioId` por um ID livre de `/horarios`; use `profissionalId` igual ao `profissional_id` desse horario):

```bash
curl -X POST http://localhost:3000/consultas \
  -H 'Content-Type: application/json' \
  -d '{"pacienteId":1,"profissionalId":1,"horarioId":1}'
```

### Demonstrar o ROLLBACK (transacao unica)

Escolha **outro horario livre** no endpoint `/horarios`, e mande o mesmo pedido com `simularFalha: true`:

```bash
curl -X POST http://localhost:3000/consultas \
  -H 'Content-Type: application/json' \
  -d '{"pacienteId":1,"profissionalId":1,"horarioId":2,"simularFalha":true}'
```

Esse pedido retorna erro propositalmente. Confira novamente `/horarios` e `/consultas`: **o horario continua livre e a consulta nao foi salva**. A reserva e a criacao fazem parte da mesma transacao do SQLite.

Se o `horarioId` 2 ja estiver reservado, escolha qualquer outro ID livre da lista que pertença ao profissional 1 (ou ajuste `profissionalId`).

## Estrutura

```text
agendamento-clinica/
├── src/
│   ├── modules/
│   │   ├── pacientes/        # valida paciente
│   │   ├── profissionais/    # valida profissional
│   │   ├── agenda/          # consulta e reserva horarios
│   │   ├── consultas/       # controller, service, entity, repository
│   │   └── notificacoes/    # envia aviso apos confirmar
│   ├── shared/              # logs, erros, utilitarios HTTP
│   ├── database/            # uma conexao, um banco SQLite
│   ├── app.module.ts        # conecta os services no mesmo processo
│   └── main.ts              # UNICO ponto de entrada
├── docs/
│   ├── diagrama.svg
│   ├── diagrama.mmd
│   └── roteiro-apresentacao.md
├── data/                   # base SQLite gerada quando iniciar
├── package.json            # UM SO
└── Dockerfile              # UM SO deploy
```

## Caminho da requisicao principal

```text
POST /consultas
  -> ConsultasController.criar()
     -> ConsultasService.criar()
        -> PacientesService.verificarCadastro()
        -> ProfissionaisService.verificarCadastro()
        -> BEGIN TRANSACTION
        -> AgendaService.reservar()     [UPDATE em horarios]
        -> ConsultasRepository.criar()  [INSERT em consultas]
        -> COMMIT (ou ROLLBACK em caso de falha)
        -> NotificacoesService.avisarPaciente()
```

Entre os modulos sao feitas **chamadas de metodos, sem HTTP**. Cada repositorio acessa **apenas a tabela do seu modulo**. A unica excecao e a inicializacao tecnica das tabelas, concentrada em `database/schema.ts`.

## Tres vantagens PROVADAS

**1. Transacao unica:** em `src/modules/consultas/consultas.service.ts`, `BEGIN IMMEDIATE` abre uma transacao; o modulo agenda atualiza `horarios`, e o modulo consultas insere em `consultas` usando a mesma conexao. Um erro executa `ROLLBACK` e desfaz ambos.

**2. Execucao simples:** existe um unico `package.json`, um unico `main.ts` e somente um comando: `npm run start`. Um processo roda tudo.

**3. Debug facil:** os logs de `shared/logs.ts` reutilizam o mesmo `traceId` do HTTP ate os services. Um breakpoint em `ConsultasService.criar()` e suficiente para seguir as chamadas, tudo no mesmo processo.

## ✂️ Primeiro candidato a virar microsservico: notificacoes

Notificacoes e o melhor candidato porque pode evoluir para envio de SMS, e-mail e WhatsApp de modo independente e com cargas diferentes. Ele ja e chamado apos o commit: assim, extrai-lo no futuro nao obriga a separar a transacao entre agenda e consultas.

## Observacao sobre o escopo

E um **esqueleto funcional didatico**, sem login, cadastro via API, pagamento ou integracao real com mensagens. Isso e intencional: o trabalho avalia a organizacao monolitica e nao regras completas de negocio.

## Apresentacao em 5 minutos

Veja `docs/roteiro-apresentacao.md`.
