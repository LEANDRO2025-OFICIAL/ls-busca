// A demonstração da vitrine (docs/site/motor.js) precisa dar o mesmo resultado do código aberto em src/.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as fonte from "../src/index.ts";
import * as site from "../docs/site/motor.js";

const licitacoes = [
  { objeto: "Aquisição de cimento, areia e brita", orgao: "Secretaria de Obras (exemplo)", complemento: null, uf: "SP", municipio: "Exemplo", modalidadeId: 6, valorCentavos: 8_400_000 },
  { objeto: "Fornecimento de gêneros alimentícios", orgao: "Secretaria de Educação (exemplo)", uf: "PR", municipio: null, modalidadeId: 6, valorCentavos: 32_000_000 },
  { objeto: "Aquisição de cimento e asfalto usinado", orgao: "Departamento de Estradas (exemplo)", complemento: "Pavimentação", uf: "MG", municipio: "Exemplo", modalidadeId: 4, valorCentavos: 240_000_000 },
  { objeto: "Material de construção: cimentos e telhas", orgao: "Universidade (exemplo)", uf: "SP", municipio: null, modalidadeId: 8, valorCentavos: null },
];
const buscas = ["", "cimento", "cimento -asfalto", '"material de construção" cimento', "CIMENTO or areia", "limpeza", "-cimento"];
const filtros = [
  {},
  { uf: "sp" },
  { valorMaxCentavos: 10_000_000 },
  { valorMinCentavos: 10_000_000, modalidade: 4 },
  { municipio: "exemplo", algumDe: ["areia", "telha"] },
];

test("normalizar e lerTermos do site iguais aos de src", () => {
  for (const texto of [...buscas, "Aquisição de Água/Esgoto nº 12", "  ÁÉÍÕÇ  ", "pré-moldado"]) {
    assert.equal(site.normalizar(texto), fonte.normalizar(texto));
    assert.deepEqual(site.lerTermos(texto), fonte.lerTermos(texto));
  }
});

test("casar do site igual ao de src", () => {
  for (const q of buscas) {
    for (const f of filtros) {
      const criterio = { ...fonte.lerTermos(q), uf: null, municipio: null, modalidade: null, valorMinCentavos: null, valorMaxCentavos: null, ...f };
      for (const l of licitacoes) {
        assert.deepEqual(site.casar(criterio, l), fonte.casar(criterio, l), `${q} ${JSON.stringify(f)} ${l.objeto}`);
      }
    }
  }
});

test("aderência do site igual à de src", () => {
  const sinais = [
    { totalTermos: 0, termosCasados: [], excluidosCasados: [], ufNoPerfil: null, modalidadeNoPerfil: null },
    { totalTermos: 2, termosCasados: [], excluidosCasados: [], ufNoPerfil: true, modalidadeNoPerfil: true },
    { totalTermos: 2, termosCasados: ["cimento"], excluidosCasados: [], ufNoPerfil: null, modalidadeNoPerfil: null },
    { totalTermos: 3, termosCasados: ["cimento", "areia", "brita"], excluidosCasados: [], ufNoPerfil: true, modalidadeNoPerfil: false },
    { totalTermos: 4, termosCasados: ["a", "b", "c", "d"], excluidosCasados: [], ufNoPerfil: false, modalidadeNoPerfil: false },
    { totalTermos: 1, termosCasados: ["cimento"], excluidosCasados: ["asfalto"], ufNoPerfil: true, modalidadeNoPerfil: true },
  ];
  for (const s of sinais) {
    const a = site.calcularAderencia(s, "SP", "Pregão");
    assert.deepEqual(a, fonte.calcularAderencia(s, "SP", "Pregão"));
    assert.equal(site.faixaAderencia(a?.pontuacao ?? null), fonte.faixaAderencia(a?.pontuacao ?? null));
  }
  for (const p of [null, 0, 39, 40, 69, 70, 100]) assert.equal(site.faixaAderencia(p), fonte.faixaAderencia(p));
});

test("termosPresentes segue a regra de começo de palavra", () => {
  assert.deepEqual(site.termosPresentes(["cimento", "areia"], licitacoes[1]), []);
  assert.deepEqual(site.termosPresentes(["cimento", "telha"], licitacoes[3]), ["cimento", "telha"]);
});
