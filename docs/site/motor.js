// Versão em JavaScript, para o navegador, da lógica aberta em src/casamento.ts e src/aderencia.ts.
// Mantida igual ao TypeScript: tests/vitrine.test.mjs compara as duas a cada execução dos testes.

/** Minúsculas, sem acento, só letras e números separados por um espaço. */
export function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Lê o texto da busca (cimento -asfalto "material de construção") em termos e termos excluídos. */
export function lerTermos(q) {
  const termos = new Set();
  const excluidos = new Set();
  for (const m of q.matchAll(/(-?)"([^"]+)"|(-?)(\S+)/g)) {
    const negado = (m[1] ?? m[3]) === '-';
    const termo = normalizar(m[2] ?? m[4] ?? '');
    if (!termo || termo === 'or') continue;
    (negado ? excluidos : termos).add(termo);
  }
  return { termos: [...termos], excluidos: [...excluidos] };
}

/** Casa no começo de palavra: "cimento" pega "cimentos" e não pega "fornecimento". */
function contem(texto, termo) {
  return texto.includes(` ${termo}`);
}

/** Texto da licitação pronto para a comparação (normalizado, com espaços nas pontas). */
export function textoDaLicitacao(l) {
  return ` ${normalizar(`${l.objeto} ${l.orgao} ${l.complemento ?? ''}`)} `;
}

/** Quais termos da lista aparecem na licitação. */
export function termosPresentes(termos, l) {
  const texto = textoDaLicitacao(l);
  return termos.filter((t) => contem(texto, normalizar(t)));
}

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

/** Diz se a licitação casa com o critério e, se casa, o motivo em uma frase curta. */
export function casar(c, l) {
  if (c.uf && c.uf.toUpperCase() !== l.uf.toUpperCase()) return { casa: false };
  if (c.municipio && normalizar(c.municipio) !== normalizar(l.municipio ?? '')) return { casa: false };
  if (c.modalidade != null && c.modalidade !== l.modalidadeId) return { casa: false };
  if (c.valorMinCentavos != null && (l.valorCentavos == null || l.valorCentavos < c.valorMinCentavos)) return { casa: false };
  if (c.valorMaxCentavos != null && (l.valorCentavos == null || l.valorCentavos > c.valorMaxCentavos)) return { casa: false };

  const texto = textoDaLicitacao(l);
  if (c.excluidos.some((t) => contem(texto, normalizar(t)))) return { casa: false };
  if (!c.termos.every((t) => contem(texto, normalizar(t)))) return { casa: false };
  const doRamo = (c.algumDe ?? []).filter((t) => contem(texto, normalizar(t)));
  if (c.algumDe?.length && doRamo.length === 0) return { casa: false };

  const motivo = [
    ...[...c.termos, ...doRamo].slice(0, 4).map((t) => `contém “${t}”`),
    c.uf && `UF ${c.uf.toUpperCase()}`,
    c.municipio && `município ${l.municipio}`,
    c.modalidade != null && 'modalidade escolhida',
    c.valorMinCentavos != null && `valor a partir de ${reais.format(c.valorMinCentavos / 100)}`,
    c.valorMaxCentavos != null && `valor até ${reais.format(c.valorMaxCentavos / 100)}`,
  ].filter(Boolean);
  return { casa: true, motivo: motivo.length ? motivo.join('; ') : 'licitação nova' };
}

/** Nota de 0 a 100 de quanto a licitação combina com o ramo, com os motivos. */
export function calcularAderencia(s, uf, modalidade) {
  if (s.totalTermos === 0) return null;
  if (s.excluidosCasados.length > 0) {
    return { pontuacao: 0, motivos: [`contém termo que você exclui: ${s.excluidosCasados.join(', ')}`] };
  }
  const motivos = [];
  let pontos = 0;
  if (s.termosCasados.length > 0) {
    pontos += Math.min(80, 50 + 15 * (s.termosCasados.length - 1));
    motivos.push(`contém ${s.termosCasados.map((t) => `"${t}"`).join(', ')}`);
  }
  if (s.ufNoPerfil !== false) {
    pontos += 10;
    if (s.ufNoPerfil) motivos.push(`UF atendida: ${uf}`);
  }
  if (s.modalidadeNoPerfil !== false) {
    pontos += 10;
    if (s.modalidadeNoPerfil) motivos.push(`modalidade escolhida: ${modalidade}`);
  }
  return { pontuacao: s.termosCasados.length > 0 ? Math.min(100, pontos) : Math.min(20, pontos), motivos };
}

/** Converte a pontuação (0 a 100) na faixa mostrada ao usuário. */
export function faixaAderencia(pontuacao) {
  if (pontuacao == null) return 'sem-perfil';
  if (pontuacao >= 70) return 'alta';
  if (pontuacao >= 40) return 'media';
  return 'baixa';
}
