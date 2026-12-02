# LS Busca (vitrine pública)

Encontre licitações públicas abertas no PNCP que combinam com o ramo da sua empresa.

**Demonstração online (dados fictícios, sem cadastro):** [https://leandro2025-oficial.github.io/leandrosantoslicitacoes/ls-agi/demo/ls-licitante/](https://leandro2025-oficial.github.io/leandrosantoslicitacoes/ls-agi/demo/ls-licitante/) · **Página do produto (LS Licitante):** [https://leandro2025-oficial.github.io/leandrosantoslicitacoes/ls-agi/produtos/ls-licitante.html](https://leandro2025-oficial.github.io/leandrosantoslicitacoes/ls-agi/produtos/ls-licitante.html)

> **EN:** public showcase of LS Licitante, an opportunity radar that reads Brazil's National Public Procurement Portal (PNCP) and tells suppliers which open tenders match their business, with a 0 to 100 fit score and the reasons. By default it only shows tenders that close in 8 days or more, so there is time to prepare the bid. The full SaaS core is private.

[![CI](https://github.com/LEANDRO2025-OFICIAL/ls-busca/actions/workflows/ci.yml/badge.svg)](https://github.com/LEANDRO2025-OFICIAL/ls-busca/actions/workflows/ci.yml)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-green)

Este repositório é uma **vitrine**: mostra, com código aberto e testado, as partes centrais da lógica do LS Busca. O produto completo é um SaaS e o núcleo comercial é mantido em repositório privado por segurança.

## O problema

As compras públicas brasileiras estão espalhadas em milhares de órgãos (prefeituras, estados, autarquias, universidades). Uma empresa que quer vender para o governo precisa vasculhar portais diferentes todos os dias. Quem não tem uma equipe dedicada perde oportunidades, muitas vezes por não ter visto o edital a tempo.

## A solução

O LS Busca lê continuamente a base pública do PNCP (Portal Nacional de Contratações Públicas), organiza tudo em um só lugar e avisa a empresa quando surge uma licitação do seu ramo, com o motivo do aviso e o prazo para participar.

## Impacto

- **Pequenas empresas:** quem não tinha tempo ou equipe para monitorar portais passa a competir em condições mais próximas das grandes. Mais concorrência tende a baixar preços para o poder público.
- **Transparência pública:** os dados já são públicos, mas difíceis de usar. Torná-los fáceis de buscar e acompanhar aumenta a participação e o controle social das compras.

## Funcionalidades (alto nível)

- **Busca** por termos, frases e exclusões, com filtros de UF, município, modalidade e valor.
- **Alertas por ramo:** avisos automáticos quando uma licitação nova combina com o que a empresa vende.
- **Nota de aderência (0 a 100):** quanto cada licitação combina com o perfil, com os motivos explicados.
- **Calendário de prazos:** datas de abertura e encerramento de propostas.
- **Contratos:** acompanhamento de contratos firmados.

## O que é aberto aqui

| Arquivo | Conteúdo |
| --- | --- |
| `src/casamento.ts` | Lógica pura do casamento entre alerta e licitação (normalização, leitura de termos, filtros e motivo). |
| `src/aderencia.ts` | Cálculo da nota de aderência e das faixas (alta, média, baixa). |
| `src/pncp.ts` | Cliente mínimo da API pública de consulta do PNCP, com retry e backoff, `dataBrasilia` e `paraLinhaLicitacao`. |
| `tests/` | Testes com `node:test`, sem rede. |
| `docs/arquitetura.md` | Visão geral da arquitetura. |

Não há dependências de runtime. O que não está aqui (painel, ingestão agendada, banco, contas e demais módulos comerciais) fica no núcleo privado.

## Uso rápido

```ts
import { casar, lerTermos } from "./src/index.ts";

const { termos, excluidos } = lerTermos('cimento -asfalto "material de construção"');
const resultado = casar(
  { termos, excluidos, uf: "MS", municipio: null, modalidade: null, valorMinCentavos: null, valorMaxCentavos: null },
  { objeto: "Aquisição de cimento", orgao: "Prefeitura", uf: "MS", municipio: "Dourados", modalidadeId: 6, valorCentavos: null },
);
// resultado.casa === false (falta "material de construcao" no texto); com os termos certos, vem o motivo.
```

## Desenvolvimento

Requer Node 22 ou superior.

```bash
npm install
npm run typecheck
npm test
```

## Stack

TypeScript, Node.js 22, PostgreSQL (no produto), API pública de consulta do PNCP.

## Demo

https://ls-busca-production.up.railway.app (acesso por convite).

## Projetos relacionados

- https://github.com/LEANDRO2025-OFICIAL/fiscalize
- https://github.com/LEANDRO2025-OFICIAL/licitacao-14133

## Segurança

Veja [SECURITY.md](SECURITY.md).

## Licença

MIT, copyright 2026 LS AGI Brasil. Veja [LICENSE](LICENSE).

---

# English

## LS Busca (public showcase)

Find open public tenders on Brazil's PNCP that match your company's line of business.

This repository is a **showcase**: open, tested code for the core logic of LS Busca. The full product is a SaaS, and the commercial core is kept in a private repository for security reasons.

### The problem

Brazilian public procurement is scattered across thousands of public bodies (city halls, states, agencies, universities). A company that wants to sell to the government has to check many different portals every day. Companies without a dedicated team miss opportunities, often because they never saw the tender notice in time.

### The solution

LS Busca continuously reads the public PNCP (Portal Nacional de Contratações Públicas) data, puts everything in one place, and notifies a company when a tender in its line of business appears, with the reason for the alert and the deadline to participate.

### Impact

- **Small businesses:** companies without the time or staff to monitor portals can compete on terms closer to those of large firms. More competition tends to lower prices for the public sector.
- **Public transparency:** the data is already public but hard to use. Making it easy to search and follow increases participation and social oversight of public purchasing.

### Features (high level)

- **Search** by terms, phrases and exclusions, with filters for state, city, procurement modality and value.
- **Alerts by line of business:** automatic notices when a new tender matches what the company sells.
- **Fit score (0 to 100):** how well each tender matches the profile, with the reasons explained.
- **Deadline calendar:** opening and closing dates for bids.
- **Contracts:** tracking of signed contracts.

### What is open here

| File | Content |
| --- | --- |
| `src/casamento.ts` | Pure logic matching an alert against a tender (normalization, term parsing, filters, match reason). |
| `src/aderencia.ts` | Fit score calculation and bands (high, medium, low). |
| `src/pncp.ts` | Minimal client for the PNCP public query API, with retry and backoff, `dataBrasilia` and `paraLinhaLicitacao`. |
| `tests/` | Tests using `node:test`, no network needed. |
| `docs/arquitetura.md` | Architecture overview (in Portuguese). |

There are no runtime dependencies. Everything else (dashboard, scheduled ingestion, database, accounts and other commercial modules) lives in the private core.

### Development

Requires Node 22 or newer.

```bash
npm install
npm run typecheck
npm test
```

### Stack

TypeScript, Node.js 22, PostgreSQL (in the product), PNCP public query API.

### Demo

https://ls-busca-production.up.railway.app (invitation only).

### Related projects

- https://github.com/LEANDRO2025-OFICIAL/fiscalize
- https://github.com/LEANDRO2025-OFICIAL/licitacao-14133

### Security

See [SECURITY.md](SECURITY.md).

### License

MIT, copyright 2026 LS AGI Brasil. See [LICENSE](LICENSE).
