// Cliente PNCP: datas de Brasília, conversão de linha e retry/backoff (sem rede, com fetch falso).
import assert from "node:assert/strict";
import { test } from "node:test";
import { buscarPropostasAbertas, dataBrasilia, paraLinhaLicitacao } from "../src/pncp.ts";

test("dataBrasilia: trata data sem fuso como UTC-3", () => {
  assert.equal(dataBrasilia("2026-10-23T08:59:00")?.toISOString(), "2026-10-23T11:59:00.000Z");
});

test("dataBrasilia: ignora frações e sufixos depois dos segundos", () => {
  assert.equal(dataBrasilia("2026-10-23T08:59:00.123")?.toISOString(), "2026-10-23T11:59:00.000Z");
});

test("dataBrasilia: vazio e inválido viram null", () => {
  assert.equal(dataBrasilia(null), null);
  assert.equal(dataBrasilia(undefined), null);
  assert.equal(dataBrasilia(""), null);
  assert.equal(dataBrasilia("não é data"), null);
});

const compra = {
  numeroControlePNCP: "11222333000181-1-000001/2026",
  anoCompra: 2026,
  sequencialCompra: 1,
  objetoCompra: "  Aquisição de cimento  ",
  modalidadeId: 6,
  modalidadeNome: "Pregão - Eletrônico",
  situacaoCompraId: "1",
  situacaoCompraNome: "Divulgada",
  valorTotalEstimado: 1234.56,
  dataEncerramentoProposta: "2026-10-23T08:59:00",
  orgaoEntidade: { cnpj: "11222333000181", razaoSocial: "Prefeitura Exemplo" },
  unidadeOrgao: { ufSigla: "MS", municipioNome: "Dourados" },
};

test("paraLinhaLicitacao: normaliza campos e converte valor para centavos", () => {
  const l = paraLinhaLicitacao(compra);
  assert.equal(l.objeto, "Aquisição de cimento");
  assert.equal(l.valorEstimadoCentavos, 123456);
  assert.equal(l.situacaoId, 1);
  assert.equal(l.srp, false);
  assert.equal(l.uf, "MS");
  assert.equal(l.dataEncerramento?.toISOString(), "2026-10-23T11:59:00.000Z");
  assert.equal(l.dataAbertura, null);
});

const resposta = (status, corpo) => new Response(corpo === undefined ? null : JSON.stringify(corpo), { status });
const semEspera = () => {
  const esperas = [];
  return { esperas, esperarFn: async (ms) => void esperas.push(ms) };
};

test("buscarPropostasAbertas: monta a URL e limita a página a 50", async () => {
  let urlChamada = "";
  const fetchFn = async (u) => {
    urlChamada = u;
    return resposta(200, { data: [], totalRegistros: 0, totalPaginas: 0, numeroPagina: 1 });
  };
  await buscarPropostasAbertas({ dataFinal: "20261231", modalidade: 6, uf: "MS", pagina: 1, tamanhoPagina: 500 }, { fetchFn });
  const q = new URL(urlChamada).searchParams;
  assert.equal(q.get("tamanhoPagina"), "50");
  assert.equal(q.get("codigoModalidadeContratacao"), "6");
  assert.equal(q.get("uf"), "MS");
  assert.equal(q.get("dataFinal"), "20261231");
});

test("buscarPropostasAbertas: 204 devolve página vazia", async () => {
  const r = await buscarPropostasAbertas({ dataFinal: "20261231", modalidade: 6, pagina: 1 }, { fetchFn: async () => resposta(204) });
  assert.deepEqual(r.data, []);
});

test("buscarPropostasAbertas: 5xx e 429 tentam de novo com espera crescente", async () => {
  const { esperas, esperarFn } = semEspera();
  const sequencia = [500, 429, 200];
  const fetchFn = async () => {
    const s = sequencia.shift();
    return s === 200 ? resposta(200, { data: [compra], totalRegistros: 1, totalPaginas: 1, numeroPagina: 1 }) : resposta(s);
  };
  const r = await buscarPropostasAbertas({ dataFinal: "20261231", modalidade: 6, pagina: 1 }, { fetchFn, esperarFn });
  assert.equal(r.data.length, 1);
  assert.deepEqual(esperas, [2_000, 20_000 * 2]);
});

test("buscarPropostasAbertas: erro de rede é repetido e depois propagado", async () => {
  const { esperas, esperarFn } = semEspera();
  let chamadas = 0;
  const fetchFn = async () => {
    chamadas++;
    throw new Error("queda");
  };
  await assert.rejects(buscarPropostasAbertas({ dataFinal: "20261231", modalidade: 6, pagina: 1 }, { fetchFn, esperarFn }), /queda/);
  assert.equal(chamadas, 4);
  assert.deepEqual(esperas, [3_000, 6_000, 12_000]);
});

test("buscarPropostasAbertas: 4xx falha sem retry", async () => {
  const { esperas, esperarFn } = semEspera();
  await assert.rejects(
    buscarPropostasAbertas({ dataFinal: "20261231", modalidade: 6, pagina: 1 }, { fetchFn: async () => resposta(400), esperarFn }),
    /HTTP 400/,
  );
  assert.deepEqual(esperas, []);
});
