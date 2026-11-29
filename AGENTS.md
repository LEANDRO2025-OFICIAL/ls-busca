# AGENTS.md: regras para agentes de código (Codex e outros)

Repositório da LS AGI Brasil. O trabalho é orquestrado: um agente Claude escreve a issue ou o briefing e você executa e abre o PR. Uma pessoa aprova o merge.

## Fluxo
- Faça só o que a issue ou o briefing pede (campos TASK, IN, OUT, DONE, NO). Achou algo fora do escopo: não mexa, descreva no PR.
- Uma branch por tarefa, com prefixo `codex/`. Nunca trabalhe na branch de outro agente, nunca faça push na branch padrão e nunca faça merge.
- Abra o PR em rascunho, pequeno e revisável, com três seções: o que mudou, como validou (comandos e resultado) e riscos.
- Prefira o modelo padrão. Não use Fast mode.

## Segurança (obrigatório)
- Nunca commite segredos (chaves, tokens, senhas, `.env`), dados pessoais ou CPF/CNPJ de terceiros.
- Valide toda entrada externa, use consultas parametrizadas, nada de `eval` ou execução de string.
- Não afrouxe autenticação, autorização, CSP, rate limit, RLS ou outras checagens existentes.
- Dependência nova só com justificativa no PR.
- Nunca desative, pule ou apague teste para o CI ficar verde.

## Validação
Antes de abrir ou atualizar o PR, rode os comandos abaixo e cole o resultado no PR.

```
npm ci
npm run typecheck
npm test
```

## Estilo
- Siga o padrão do código vizinho. Textos de interface e documentação em português do Brasil.

## Revisão de PR (`@codex review`)
- Aponte só defeitos reais: bug, falha de segurança, regressão, teste faltando em regra de negócio crítica. Sem comentários de estilo.
