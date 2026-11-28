// Nota de aderência (0 a 100) e faixas (lógica pura de src/aderencia.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { calcularAderencia, faixaAderencia } from "../src/aderencia.ts";

const sinais = (s = {}) => ({
  totalTermos: 2,
  termosCasados: [],
  excluidosCasados: [],
  ufNoPerfil: null,
  modalidadeNoPerfil: null,
  ...s,
});

test("sem termos no ramo não há nota", () => {
  assert.equal(calcularAderencia(sinais({ totalTermos: 0 }), "MS", "Pregão"), null);
});

test("termo excluído zera a nota e explica", () => {
  const r = calcularAderencia(sinais({ termosCasados: ["cimento"], excluidosCasados: ["asfalto"] }), "MS", "Pregão");
  assert.equal(r?.pontuacao, 0);
  assert.match(r?.motivos[0] ?? "", /asfalto/);
});

test("mais termos casados sobem a nota; teto de 100", () => {
  const um = calcularAderencia(sinais({ termosCasados: ["a"] }), "MS", "Pregão");
  const dois = calcularAderencia(sinais({ termosCasados: ["a", "b"] }), "MS", "Pregão");
  const muitos = calcularAderencia(sinais({ termosCasados: ["a", "b", "c", "d"], ufNoPerfil: true, modalidadeNoPerfil: true }), "MS", "Pregão");
  assert.equal(um?.pontuacao, 70);
  assert.equal(dois?.pontuacao, 85);
  assert.equal(muitos?.pontuacao, 100);
});

test("UF ou modalidade fora do perfil tiram 10 pontos cada", () => {
  const base = calcularAderencia(sinais({ termosCasados: ["a"] }), "MS", "Pregão")?.pontuacao ?? 0;
  const foraUf = calcularAderencia(sinais({ termosCasados: ["a"], ufNoPerfil: false }), "MS", "Pregão")?.pontuacao;
  const foraAmbos = calcularAderencia(sinais({ termosCasados: ["a"], ufNoPerfil: false, modalidadeNoPerfil: false }), "MS", "Pregão")?.pontuacao;
  assert.equal(foraUf, base - 10);
  assert.equal(foraAmbos, base - 20);
});

test("sem termo do ramo, UF e modalidade nunca passam de 20", () => {
  const r = calcularAderencia(sinais({ ufNoPerfil: true, modalidadeNoPerfil: true }), "MS", "Pregão");
  assert.equal(r?.pontuacao, 20);
});

test("motivos citam termo, UF e modalidade", () => {
  const r = calcularAderencia(sinais({ termosCasados: ["cimento"], ufNoPerfil: true, modalidadeNoPerfil: true }), "MS", "Pregão");
  assert.deepEqual(r?.motivos, ['contém "cimento"', "UF atendida: MS", "modalidade escolhida: Pregão"]);
});

test("faixas: sem perfil, baixa, média e alta nos cortes", () => {
  assert.equal(faixaAderencia(null), "sem-perfil");
  assert.equal(faixaAderencia(0), "baixa");
  assert.equal(faixaAderencia(39), "baixa");
  assert.equal(faixaAderencia(40), "media");
  assert.equal(faixaAderencia(69), "media");
  assert.equal(faixaAderencia(70), "alta");
  assert.equal(faixaAderencia(100), "alta");
});
