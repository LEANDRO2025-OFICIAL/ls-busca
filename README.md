# LS Licitante

O trabalho do setor de licitação de uma empresa que vende ao governo, num só sistema: encontrar a licitação certa, auditar o edital, manter a habilitação em dia, formar preço por item com alerta de exequibilidade, preparar esclarecimento, impugnação, recurso e contrarrazões, analisar concorrentes por CNPJ e cumprir cada prazo. As decisões e a assinatura continuam com a empresa.

Apresentação do produto: https://leandro2025-oficial.github.io/ls-busca/

Demonstrações dos módulos (dados fictícios): https://leandro2025-oficial.github.io/LS-AGI-BRASIL/produtos/demonstracoes.html

[English version below](#english).

O LS Licitante é um sistema em produção, com acesso por convite. O nome anterior do produto era LS Busca, e por isso o repositório se chama `ls-busca`. Este repositório só apresenta o produto. O LS Licitante é comercial e todo o código é privado.

## O problema

As compras públicas brasileiras são publicadas por milhares de órgãos (prefeituras, estados, autarquias, universidades). O PNCP (Portal Nacional de Contratações Públicas) reúne essas publicações, mas acompanhar o portal todos os dias, ler cada edital e montar a documentação pede uma equipe que a pequena empresa não tem. A oportunidade costuma ser vista quando o prazo já está no fim, e o erro do edital só é percebido depois da proposta enviada.

Antes de escrever o produto, mapeamos 100 dores do setor, 50 de órgãos públicos e 50 de empresas (levantamento interno de 30/11/2026). O LS Licitante cuida do lado da empresa.

## O que o LS Licitante faz hoje

O sistema lê o PNCP a cada 10 minutos e mostra todas as licitações disponíveis, escondendo apenas as que abrem no mesmo dia e avisando quando o prazo é curto. As telas da versão atual, pela ordem em que o trabalho acontece:

**Encontrar**

- Para você: recomendações pelo ramo da empresa, com nota de aderência de 0 a 100 e o motivo da nota.
- Buscar: busca por termos, frases e exclusões, com filtros de UF, município, modalidade e valor.
- Alertas: aviso quando surge uma licitação que casa com os critérios salvos.
- Início: números do funil e próximos prazos.

**Decidir**

- Licitação: detalhe com os itens publicados no PNCP e calculadora de preço por item, com alerta de exequibilidade.
- Auditoria de edital: lê o PDF do edital (do PNCP, enviado ou texto colado) e aponta falhas à luz da Lei 14.133/2021. Disponível no plano Profissional.
- Concorrente: análise por CNPJ, nunca por CPF. Mostra sanções dos cadastros CEIS e CNEP quando a chave de acesso da CGU está configurada.

**Preparar**

- Checklist de habilitação: confere os documentos exigidos no edital com o cofre da empresa na data da sessão.
- Peças: impugnação e pedido de esclarecimento montados por teses sugeridas pela cláusula do edital, já preenchidos com os dados da licitação e baixados em Word.
- Declarações, documentos e certidões, planilhas de custos.

**Acompanhar**

- Calendário, funil e radar de prazos.
- Contratos e comunidade.
- Robô de lances: hoje só em simulação (veja os limites).



## Arquitetura em alto nível

```mermaid
flowchart LR
  PNCP[API pública do PNCP] -->|a cada 10 min| ING[Ingestão]
  ING --> DB[(PostgreSQL)]
  DB --> LOGICA[Casamento e aderência]
  LOGICA --> PAINEL[Painel web]
```

Todo o código é privado. Detalhes em [docs/arquitetura.md](docs/arquitetura.md).

Stack: TypeScript, Node.js 22, PostgreSQL (no produto), API pública de consulta do PNCP.

## Limites

- Acesso por convite: o cadastro público está fechado. Para conhecer o sistema, peça pelo e-mail.
- Fonte de dados: PNCP. O que o órgão não publicou lá não aparece, e dado errado na origem chega errado.
- Robô de lances só em simulação. O envio real está desligado por padrão até haver parecer jurídico.
- Auditoria de edital e peças são apoio e precisam de conferência humana.
- O sistema organiza informação e prazos. Não há garantia de resultado em licitação.

## Segurança

Em alto nível, o produto guarda senhas apenas como hash, oferece verificação em duas etapas, limita tentativas de login, aplica política de segurança de conteúdo restritiva, cifra segredos em repouso e usa conexão cifrada com o banco. O núcleo privado tem 372 testes automatizados.

Para relatar uma vulnerabilidade, veja [SECURITY.md](SECURITY.md).


## Acesso e contato

Acesso por convite, peça pelo e-mail: lslicitacoes22@gmail.com

## Projetos relacionados

- CicloGov, suíte para o órgão público: https://github.com/LEANDRO2025-OFICIAL/fiscalize
- licitacao-14133, geração e análise de documentos do processo: https://github.com/LEANDRO2025-OFICIAL/licitacao-14133

## Direitos

Produto comercial da LS AGI Brasil. Todo o código é privado; este repositório só apresenta o produto. Todos os direitos reservados.

---

<a id="english"></a>

# English

## LS Licitante

Brazilian public tenders from PNCP, organized for companies that sell to government: what fits the company's line of business, why it fits, and how long there is to bid.

Product overview: https://leandro2025-oficial.github.io/ls-busca/en/

Module walkthroughs (fictitious data): https://leandro2025-oficial.github.io/LS-AGI-BRASIL/en/produtos/demonstracoes.html

LS Licitante is a system in production, invitation only. The product was previously named LS Busca, which is why the repository is called `ls-busca`. This repository only presents the product. LS Licitante is commercial and all of its code is private.

### The problem

Brazilian public purchasing is published by thousands of public bodies (city halls, states, agencies, universities). PNCP (Portal Nacional de Contratações Públicas) gathers those notices, but watching the portal every day, reading each tender notice and assembling the paperwork takes a team that a small company does not have. Opportunities are often seen when the deadline is nearly over, and flaws in a notice are noticed only after the bid is sent.

Before building the product we mapped 100 pain points in the sector, 50 from public bodies and 50 from companies (internal survey, 30 Nov 2026). LS Licitante addresses the company side.

### What LS Licitante does today

The system reads PNCP every 10 minutes and shows every available tender, hiding only those that open on the same day and warning when the deadline is short. Current screens, in the order the work happens:

- **Find:** recommendations by line of business with a 0 to 100 fit score and its reasons; search by terms, phrases and exclusions with filters for state, city, procurement type and value; alerts for saved criteria; a home screen with pipeline numbers and upcoming deadlines.
- **Decide:** tender detail with the items published on PNCP and a per-item price calculator with a low-price feasibility warning; tender notice audit, which reads the notice PDF and points out flaws under Law 14.133/2021 (Professional plan); competitor analysis by company tax ID only, never by an individual's ID, with CEIS and CNEP sanctions when the federal API key is configured.
- **Prepare:** qualification checklist against the notice on the session date; challenges and clarification requests assembled from suggested arguments, prefilled from the tender; declarations; documents and certificates; cost spreadsheets.
- **Track:** calendar, pipeline and deadline radar; contracts; community; a bidding robot in simulation only.


### Architecture at a high level

PNCP public API, read every 10 minutes by the ingestion job, feeds a PostgreSQL database. Pure matching and fit-score logic turns tenders into alerts and recommendations, shown in a web dashboard. All code is private. See [docs/arquitetura.md](docs/arquitetura.md).

Stack: TypeScript, Node.js 22, PostgreSQL (in the product), PNCP public query API.

### Limits

- Invitation only: public sign-up is closed. Ask by email.
- Data source: PNCP. What a public body did not publish there does not appear.
- The bidding robot runs in simulation only. Real submission is off by default until a legal opinion is in place.
- Notice audits and drafted filings are support tools and need human review.
- The system organizes information and deadlines. It does not promise any tender result.

### Security

At a high level, the product stores passwords only as hashes, offers two-step verification, limits login attempts, applies a restrictive content security policy, encrypts secrets at rest and uses an encrypted database connection. The private core has 372 automated tests.

To report a vulnerability, see [SECURITY.md](SECURITY.md).


### Access and contact

Invitation only, ask by email: lslicitacoes22@gmail.com

### Related projects

- CicloGov, suite for public bodies: https://github.com/LEANDRO2025-OFICIAL/fiscalize
- licitacao-14133, generation and review of procurement documents: https://github.com/LEANDRO2025-OFICIAL/licitacao-14133

### Rights

Commercial product of LS AGI Brasil. All code is private; this repository only presents the product. All rights reserved.
