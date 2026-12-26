# Simplificação — solicitações do Gustavo

Branch: `feat/gustavo-simplificacao` (a partir da main pós-PR #8)
Posicionamento: registro, auditoria e gestão de risco para contratos de
energia. Camada de informação: registra, reconcilia e evidencia obrigações;
a liquidação financeira é feita pelos próprios participantes, nos bancos
deles. Sem custódia, sem movimentação de valores, sem garantia, sem score,
sem parecer de auditoria.

## Princípio

Simplificar ao máximo a ferramenta visível, mantendo as funcionalidades
necessárias para operar corretamente. Nada de backend é apagado nesta etapa:
módulos fora do núcleo saem da navegação, continuam acessíveis por URL
direta e podem voltar com uma alteração reversível.

## Classificação das funcionalidades

### Manter visível (núcleo)
- Painel de operações (`/`) — visão geral do registro e da evidência.
- Registro de contratos (`/contracts`, `/contracts/new`) — contrato bilateral,
  documento, estados e aprovações.
- Registros & evidência (`/treasury`) — trilha ancorada na Stellar Mainnet.
- Risco & evidência (`/clearing`) — exposição e conciliação com o registro.
- Auditoria & compliance (`/audit`) — leitura para auditoria e controle.
- Assinatura (`/subscription`, rodapé) — planos e uso.
- Admin da plataforma (`/admin`, só papéis de plataforma).

### Esconder da navegação (protótipo / evolução, rotas preservadas)
- Oracle & dados de mercado (`/oracle`) — referência, não é o núcleo.
- Registros de obrigação P2P (`/p2p`) — fluxo do protótipo.
- x402 (`/x402`) — evolução para agentes, sem demanda hoje no mercado livre.
- Carteira do operador (`/wallet`) — custódia é recurso do protótipo;
  o produto não custodia recursos de clientes.
- Grade operacional (`/grid`, `/topology`) — visualização acessória.
- Operações de concessionária (`/utility/*`) — fora do cliente ideal inicial
  (comercializadora independente média / gestora).

### Rotular como protótipo (já feito nos PRs #7 e #8, manter)
- EPWR como unidade de volume do protótipo, sem investimento.
- Módulos settlement/clearing/treasury/p2p com "(prototype)" nos títulos.

### Remover de verdade (só em etapa posterior, com decisão)
- Rotas e estados com vocabulário de liquidação (SETTLED), custódia no
  backend e token — migração para o repositório novo do produto, não deleção
  apressada no protótipo premiado.

## Primeira entrega desta branch

- Navegação reduzida a um grupo, "Operação central", com 5 itens do núcleo.
- Tradução PT do novo rótulo.
- Nenhuma rota, endpoint ou tabela removidos; build inalterado em estrutura.

## Próximos passos de código do produto (piloto)

1. Ingestão de medição, nota e pagamento ligados à obrigação (CSV primeiro).
2. Versionamento imutável de documentos (hoje upload substitui).
3. Conciliação contrato × medição × nota × pagamento com fila de exceções,
   responsável, prazo e justificativa.
4. Selo de privacidade: documento cifrado/no cliente, hash com chave secreta,
   agregação diária ancorada na Stellar, prova seletiva para o auditor.
5. Dossiê de prontidão prudencial (REN ANEEL 1.187/2026, marco 15/07/2027).
6. Exposição, garantias, limites e alertas por contraparte, sem score próprio.
7. Sala do auditor com acesso escopado e revogável.
8. Testes automatizados e multi-tenant com teste anti-vazamento.

Itens 1–8 são construção do piloto, não funcionalidades prontas.
