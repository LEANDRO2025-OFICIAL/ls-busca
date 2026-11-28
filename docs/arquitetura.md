# Arquitetura (visão alta)

Este documento descreve, em alto nível, como o LS Busca funciona. Só as partes marcadas como "aberto" estão neste repositório; o restante vive no núcleo comercial privado.

## Fluxo

```mermaid
flowchart LR
  PNCP[API pública de consulta do PNCP] -->|a cada 15 min| ING[Ingestão]
  ING -->|normaliza e grava| DB[(PostgreSQL)]
  DB --> BUSCA[Busca]
  DB --> ALERTAS[Alertas por ramo]
  ING -->|licitação nova| ALERTAS
  BUSCA --> PAINEL[Painel web]
  ALERTAS -->|avisos| PAINEL
  PAINEL --> CAL[Calendário de prazos]
  PAINEL --> CONTR[Contratos]
```

## Componentes

| Componente | O que faz | Neste repositório |
| --- | --- | --- |
| Cliente PNCP | Consulta propostas abertas por modalidade e UF, com retry e backoff para limite de taxa (429) e instabilidade (5xx). | Aberto (`src/pncp.ts`) |
| Ingestão | Roda a cada 15 minutos, converte cada compra em uma linha normalizada e grava em lote. | Parcial: conversão de linha (`paraLinhaLicitacao`) |
| PostgreSQL | Guarda licitações, perfis de ramo e avisos. | Privado |
| Busca | Texto livre com termos, frases entre aspas e exclusões. | Parcial: leitura de termos (`lerTermos`) |
| Alertas | Para cada licitação nova, decide quais alertas casam e gera um aviso com o motivo. | Aberto (`src/casamento.ts`) |
| Nota de aderência | Nota de 0 a 100 de quanto a licitação combina com o ramo, com motivos. | Aberto (`src/aderencia.ts`) |
| Painel | Interface web: busca, avisos, calendário de prazos e contratos. | Privado |

## Decisões de projeto

- **Lógica pura separada do banco.** Casamento e aderência não importam nada; recebem dados e devolvem decisões, o que permite testá-las sem infraestrutura.
- **Casa no começo de palavra.** "cimento" encontra "cimentos" e não encontra "fornecimento".
- **Sem valor estimado, não casa com faixa de valor.** Não dá para afirmar que está na faixa.
- **Fuso.** O PNCP envia datas sem fuso; tratamos como horário de Brasília (UTC-3). Se o órgão enviar outro fuso, o prazo pode divergir em algumas horas.
- **Limite de taxa.** O PNCP limita a taxa de requisições; o cliente espera de forma crescente e tenta de novo antes de falhar.
