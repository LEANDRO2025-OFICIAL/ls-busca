// Cliente mínimo da API pública de Consultas do PNCP (sem autenticação).
// Documentação: https://pncp.gov.br/api/consulta/v3/api-docs

const BASE = "https://pncp.gov.br/api/consulta/v1";
const USER_AGENT = "ls-busca/0.1 (consulta de dados publicos do PNCP)";

export type CompraPncp = {
  numeroControlePNCP: string;
  anoCompra: number;
  sequencialCompra: number;
  numeroCompra?: string | null;
  processo?: string | null;
  objetoCompra: string;
  informacaoComplementar?: string | null;
  modalidadeId: number;
  modalidadeNome: string;
  modoDisputaId?: number | null;
  modoDisputaNome?: string | null;
  situacaoCompraId: string | number;
  situacaoCompraNome: string;
  srp?: boolean | null;
  valorTotalEstimado?: number | null;
  dataAberturaProposta?: string | null;
  dataEncerramentoProposta?: string | null;
  dataPublicacaoPncp?: string | null;
  dataAtualizacaoGlobal?: string | null;
  linkSistemaOrigem?: string | null;
  orgaoEntidade: { cnpj: string; razaoSocial: string };
  unidadeOrgao: { ufSigla: string; municipioNome?: string | null; codigoIbge?: string | null; nomeUnidade?: string | null };
};

export type PaginaPncp = {
  data: CompraPncp[];
  totalRegistros: number;
  totalPaginas: number;
  numeroPagina: number;
};

export type OpcoesCliente = {
  /** Substitui o fetch global (útil em testes). */
  fetchFn?: (url: string, init: RequestInit) => Promise<Response>;
  /** Substitui a espera entre tentativas (útil em testes). */
  esperarFn?: (ms: number) => Promise<void>;
};

const PAGINA_VAZIA: PaginaPncp = { data: [], totalRegistros: 0, totalPaginas: 0, numeroPagina: 0 };

const esperarPadrao = (ms: number) => new Promise<void>((resolver) => setTimeout(resolver, ms));

/** Contratações com recebimento de propostas em aberto. */
export async function buscarPropostasAbertas(
  parametros: {
    dataInicial?: string; // yyyyMMdd, início da janela de encerramento
    dataFinal: string; // yyyyMMdd, fim da janela de encerramento
    modalidade: number;
    uf?: string;
    pagina: number;
    tamanhoPagina?: number;
  },
  opcoes: OpcoesCliente = {},
): Promise<PaginaPncp> {
  const buscar = opcoes.fetchFn ?? ((u: string, init: RequestInit) => fetch(u, init));
  const esperar = opcoes.esperarFn ?? esperarPadrao;

  const url = new URL(`${BASE}/contratacoes/proposta`);
  if (parametros.dataInicial) url.searchParams.set("dataInicial", parametros.dataInicial);
  url.searchParams.set("dataFinal", parametros.dataFinal);
  url.searchParams.set("codigoModalidadeContratacao", String(parametros.modalidade));
  if (parametros.uf) url.searchParams.set("uf", parametros.uf);
  url.searchParams.set("pagina", String(parametros.pagina));
  // O PNCP rejeita tamanho > 50 com HTTP 400.
  url.searchParams.set("tamanhoPagina", String(Math.min(parametros.tamanhoPagina ?? 50, 50)));

  for (let tentativa = 0; ; tentativa++) {
    let resposta: Response;
    try {
      resposta = await buscar(url.toString(), {
        headers: { Accept: "application/json", "User-Agent": USER_AGENT },
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });
    } catch (erro) {
      // Timeout ou queda de rede: trata como instabilidade e tenta de novo.
      if (tentativa < 3) {
        await esperar(2 ** tentativa * 3_000);
        continue;
      }
      throw erro;
    }
    if (resposta.status === 204) return PAGINA_VAZIA;
    if (resposta.ok) return (await resposta.json()) as PaginaPncp;
    // 429: limite de taxa do PNCP, sem Retry-After. 5xx: instabilidade. Espera e tenta de novo.
    if (resposta.status === 429 && tentativa < 4) {
      await esperar(20_000 * (tentativa + 1));
      continue;
    }
    if (resposta.status >= 500 && tentativa < 3) {
      await esperar(2 ** tentativa * 2_000);
      continue;
    }
    const corpo = await resposta.text().catch(() => "");
    throw new Error(`PNCP respondeu HTTP ${resposta.status} em ${url.pathname} (${url.searchParams.toString()}): ${corpo.slice(0, 300)}`);
  }
}

/**
 * O PNCP manda datas sem fuso ("2026-10-23T08:59:00"). Tratamos como horário de
 * Brasília (UTC-3, sem horário de verão desde 2019).
 */
export function dataBrasilia(valor?: string | null): Date | null {
  if (!valor) return null;
  const data = new Date(`${valor.slice(0, 19)}-03:00`);
  return Number.isNaN(data.getTime()) ? null : data;
}

export function paraLinhaLicitacao(c: CompraPncp) {
  return {
    numeroControlePncp: c.numeroControlePNCP,
    cnpjOrgao: c.orgaoEntidade.cnpj,
    ano: c.anoCompra,
    sequencial: c.sequencialCompra,
    numeroCompra: c.numeroCompra ?? null,
    processo: c.processo ?? null,
    objeto: c.objetoCompra.trim(),
    informacaoComplementar: c.informacaoComplementar ?? null,
    modalidadeId: c.modalidadeId,
    modoDisputaId: c.modoDisputaId ?? null,
    modoDisputaNome: c.modoDisputaNome ?? null,
    situacaoId: Number(c.situacaoCompraId),
    situacaoNome: c.situacaoCompraNome,
    srp: Boolean(c.srp),
    valorEstimadoCentavos: c.valorTotalEstimado == null ? null : Math.round(c.valorTotalEstimado * 100),
    dataAbertura: dataBrasilia(c.dataAberturaProposta),
    dataEncerramento: dataBrasilia(c.dataEncerramentoProposta),
    dataPublicacao: dataBrasilia(c.dataPublicacaoPncp),
    dataAtualizacaoPncp: dataBrasilia(c.dataAtualizacaoGlobal),
    uf: c.unidadeOrgao.ufSigla,
    municipio: c.unidadeOrgao.municipioNome ?? null,
    codigoIbge: c.unidadeOrgao.codigoIbge ?? null,
    orgaoNome: c.orgaoEntidade.razaoSocial,
    unidadeNome: c.unidadeOrgao.nomeUnidade ?? null,
    linkOrigem: c.linkSistemaOrigem ?? null,
  };
}
