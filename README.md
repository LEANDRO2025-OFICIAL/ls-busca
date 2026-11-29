<p align="center">
  <img src="docs/imagens/banner.png" alt="LS Busca: todas as licitações abertas do Brasil, filtradas pelo que a sua empresa vende" width="100%">
</p>

<p align="center">
  <a href="https://github.com/LEANDRO2025-OFICIAL/ls-busca/actions/workflows/ci.yml"><img src="https://github.com/LEANDRO2025-OFICIAL/ls-busca/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/licen%C3%A7a-MIT-0a5c52" alt="Licença MIT">
  <img src="https://img.shields.io/badge/dados-PNCP%20oficial-0a5c52" alt="Dados oficiais do PNCP">
</p>

<p align="center"><a href="#português">Português</a> &nbsp;|&nbsp; <a href="#english">English</a></p>

---

## Português

O **LS Busca** lê todas as licitações abertas no Portal Nacional de Contratações Públicas (PNCP), mostra a cada empresa as que combinam com o que ela vende e acompanha cada uma até o contrato, com prazos e documentos de habilitação no mesmo lugar.

Este repositório é a **vitrine aberta** do produto: o código central de casamento e de nota de aderência, testado e sob licença MIT. O SaaS completo está em produção e o núcleo comercial fica em repositório privado, por segurança.

<img src="docs/imagens/apresentacao.png" alt="Página de apresentação do LS Busca com o quadro de licitações que encerram nos próximos dias" width="100%">

### O problema

As compras públicas brasileiras somam centenas de bilhões de reais por ano e estão espalhadas por milhares de órgãos: prefeituras, estados, autarquias, universidades e consórcios. Desde a Lei 14.133/2021, todas são publicadas no PNCP, mas a consulta pública não tem busca por texto nem avisa ninguém. A empresa pequena, sem equipe dedicada, perde a licitação certa porque não viu o edital a tempo.

### Como o LS Busca resolve

```mermaid
flowchart LR
  A[API pública do PNCP] -->|várias vezes por hora| B[Ingestão com limite de taxa e retomada]
  B --> C[(PostgreSQL)]
  C --> D[Casamento por termos, UF, modalidade e valor]
  D --> E[Nota de aderência 0 a 100 com motivos]
  E --> F[Alertas, funil, prazos e documentos]
```

1. A empresa cadastra o ramo: termos do que vende, termos a excluir, estados e modalidades.
2. Cada licitação aberta recebe uma **nota de aderência de 0 a 100**, com os motivos à vista.
3. Buscas viram alertas; as licitações boas vão para um funil de seis fases até o contrato.
4. Prazos de proposta, sessão e recurso vão para um calendário exportável (.ics), e certidões a vencer aparecem em destaque.

<img src="docs/imagens/aderencia.png" alt="Exemplo da nota de aderência: cada ponto tem um motivo" width="100%">

### Impacto

- **Pequenas empresas competem com as grandes.** Quem não tinha tempo para vasculhar portais passa a ver as oportunidades do seu ramo no mesmo dia em que são publicadas.
- **Mais concorrência, preço menor para o poder público.** Cada fornecedor a mais numa disputa pressiona o preço para baixo.
- **Transparência que se usa.** Os dados já são públicos; o LS Busca os torna fáceis de buscar, acompanhar e auditar.

### O que é aberto aqui

| Arquivo | Conteúdo |
| --- | --- |
| [`src/casamento.ts`](src/casamento.ts) | Casamento entre alerta e licitação: normalização, frase exata, exclusões, filtros e motivo. |
| [`src/aderencia.ts`](src/aderencia.ts) | Nota de aderência e faixas (alta, média, baixa). A mesma regra roda no produto. |
| [`src/pncp.ts`](src/pncp.ts) | Cliente mínimo da API de consulta do PNCP, com nova tentativa e espera crescente. |
| [`tests/`](tests) | Testes com `node:test`, sem rede. |
| [`docs/arquitetura.md`](docs/arquitetura.md) | Visão geral da arquitetura. |

Sem dependências em tempo de execução. Painel, ingestão agendada, banco, contas e licenças ficam no núcleo privado.

<img src="docs/imagens/busca.png" alt="Tela de busca do LS Busca, com dados de demonstração" width="100%">
<sub>Tela de busca do produto, com dados de demonstração.</sub>

### Uso rápido

```ts
import { casar, lerTermos } from "./src/index.ts";

const { termos, excluidos } = lerTermos('cimento -asfalto "material de construção"');
const resultado = casar(
  { termos, excluidos, uf: "MS", municipio: null, modalidade: null, valorMinCentavos: null, valorMaxCentavos: null },
  { objeto: "Aquisição de cimento", orgao: "Prefeitura", uf: "MS", municipio: "Dourados", modalidadeId: 6, valorCentavos: null },
);
// resultado.casa === false: falta "material de construção" no objeto. Com os termos certos, vem o motivo.
```

```bash
npm install
npm run typecheck
npm test        # Node 22 ou superior
```

### Segurança

O produto separa os dados por empresa em toda leitura e escrita, guarda senhas só como hash scrypt, limita tentativas de entrada e mantém trilha de auditoria só de acréscimo. Para relatar uma falha, veja [SECURITY.md](SECURITY.md).

### Acesso e contato

O LS Busca está em produção, com acesso por convite. Para uma demonstração com o ramo da sua empresa: **lslicitacoes22@gmail.com**.

Outros projetos abertos da LS AGI Brasil: [Fiscalize](https://github.com/LEANDRO2025-OFICIAL/fiscalize) (fiscalização de contratos) e [licitacao-14133](https://github.com/LEANDRO2025-OFICIAL/licitacao-14133) (documentos de contratação pela Lei 14.133).

Licença MIT, copyright 2026 LS AGI Brasil. Veja [LICENSE](LICENSE).

---

## English

**LS Busca** reads every open tender on Brazil's National Public Procurement Portal (PNCP), shows each company the ones that match what it sells, and tracks each tender through to the contract, with deadlines and qualification documents in one place.

This repository is the product's **open showcase**: the core matching and fit-score code, tested and MIT-licensed. The full SaaS runs in production; the commercial core is kept in a private repository for security.

### The problem

Brazilian public procurement adds up to hundreds of billions of reais a year, spread across thousands of public bodies: city halls, states, agencies, universities and consortia. Since Law 14.133/2021 every tender is published on the PNCP, but the public query has no text search and notifies no one. A small company without a dedicated team misses the right tender because it never saw the notice in time.

### How LS Busca solves it

1. The company registers what it sells: terms to include, terms to exclude, states and procurement types.
2. Every open tender gets a **fit score from 0 to 100**, with the reasons shown.
3. Searches become alerts; good tenders move through a six-stage pipeline up to the contract.
4. Bid, session and appeal deadlines go into an exportable calendar (.ics), and expiring certificates are flagged.

The diagram above shows the data flow: PNCP public API, rate-limited ingestion several times an hour, PostgreSQL, matching, scoring, and the features on top.

### Impact

- **Small businesses compete with large ones.** Companies that had no time to monitor portals see the opportunities in their field the day they are published.
- **More competition, lower prices for the public sector.** Each extra bidder pushes prices down.
- **Transparency people actually use.** The data is already public; LS Busca makes it easy to search, follow and audit.

### What is open here

| File | Content |
| --- | --- |
| [`src/casamento.ts`](src/casamento.ts) | Alert-to-tender matching: normalization, exact phrases, exclusions, filters and match reason. |
| [`src/aderencia.ts`](src/aderencia.ts) | Fit score and bands (high, medium, low). The same rule runs in the product. |
| [`src/pncp.ts`](src/pncp.ts) | Minimal PNCP query API client with retry and backoff. |
| [`tests/`](tests) | Tests using `node:test`, no network needed. |
| [`docs/arquitetura.md`](docs/arquitetura.md) | Architecture overview (Portuguese). |

No runtime dependencies. Dashboard, scheduled ingestion, database, accounts and licensing live in the private core.

### Security

The product isolates data per company on every read and write, stores passwords only as scrypt hashes, rate-limits sign-in attempts and keeps an append-only audit trail. To report a vulnerability, see [SECURITY.md](SECURITY.md).

### Access and contact

LS Busca is in production, invitation only. For a demo using your company's line of business: **lslicitacoes22@gmail.com**.

MIT License, copyright 2026 LS AGI Brasil. See [LICENSE](LICENSE).
