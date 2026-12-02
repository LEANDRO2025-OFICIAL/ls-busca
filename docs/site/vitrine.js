import { lerTermos, casar, calcularAderencia, faixaAderencia, termosPresentes } from './motor.js';

const raiz = document.documentElement;
raiz.classList.add('js');

const topo = document.getElementById('topo');
if (topo) {
  addEventListener('scroll', () => { topo.classList.toggle('rolou', scrollY > 8); }, { passive: true });
}

// Copiar comandos
function copiar(texto) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(texto);
  }
  return new Promise((ok, falha) => {
    const t = document.createElement('textarea');
    t.value = texto;
    t.setAttribute('readonly', '');
    t.className = 'fora';
    document.body.appendChild(t);
    t.select();
    let feito = false;
    try { feito = document.execCommand('copy'); } catch (e) { feito = false; }
    document.body.removeChild(t);
    if (feito) { ok(); } else { falha(new Error('copy')); }
  });
}
const vivo = document.getElementById('vivo');
document.querySelectorAll('.copiar').forEach((botao) => {
  const original = botao.textContent;
  botao.addEventListener('click', () => {
    const alvo = document.getElementById(botao.getAttribute('data-alvo'));
    if (!alvo) { return; }
    copiar(alvo.textContent).then(() => {
      botao.textContent = 'Copiado';
      if (vivo) { vivo.textContent = 'Comandos copiados.'; }
    }, () => {
      botao.textContent = 'Selecione e copie';
    }).then(() => {
      setTimeout(() => { botao.textContent = original; if (vivo) { vivo.textContent = ''; } }, 2000);
    });
  });
});

// Demonstração: licitações fictícias avaliadas pela mesma regra do código aberto.
const LICITACOES = [
  { objeto: 'Aquisição de cimento, areia e brita para manutenção de vias', orgao: 'Secretaria de Obras (órgão fictício)', uf: 'SP', municipio: null, modalidadeId: 6, modalidade: 'Pregão eletrônico', valorCentavos: 8400000 },
  { objeto: 'Fornecimento de gêneros alimentícios para a merenda escolar', orgao: 'Secretaria de Educação (órgão fictício)', uf: 'PR', municipio: null, modalidadeId: 6, modalidade: 'Pregão eletrônico', valorCentavos: 32000000 },
  { objeto: 'Aquisição de cimento e asfalto usinado para pavimentação', orgao: 'Departamento de Estradas (órgão fictício)', uf: 'MG', municipio: null, modalidadeId: 4, modalidade: 'Concorrência eletrônica', valorCentavos: 240000000 },
  { objeto: 'Material de construção: cimentos, argamassa e telhas', orgao: 'Universidade (órgão fictício)', uf: 'SP', municipio: null, modalidadeId: 8, modalidade: 'Dispensa de licitação', valorCentavos: null },
  { objeto: 'Contratação de serviços de limpeza e conservação predial', orgao: 'Autarquia (órgão fictício)', uf: 'BA', municipio: null, modalidadeId: 6, modalidade: 'Pregão eletrônico', valorCentavos: 56000000 },
  { objeto: 'Aquisição de materiais de limpeza e higiene', orgao: 'Fundo de Saúde (órgão fictício)', uf: 'PR', municipio: null, modalidadeId: 8, modalidade: 'Dispensa de licitação', valorCentavos: 3800000 },
];
const NOME_FAIXA = { alta: 'Aderência alta', media: 'Aderência média', baixa: 'Aderência baixa' };
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) { no.className = classe; }
  if (texto != null) { no.textContent = texto; }
  return no;
}

const campoTermos = document.getElementById('d-termos');
const campoUf = document.getElementById('d-uf');
const campoValor = document.getElementById('d-valor');
const lista = document.getElementById('d-lista');
const resumo = document.getElementById('d-resumo');

function avaliar() {
  const { termos, excluidos } = lerTermos(campoTermos.value);
  const uf = campoUf.value || null;
  const valorMax = campoValor.value ? Number(campoValor.value) : null;
  const criterio = { termos, excluidos, uf, municipio: null, modalidade: null, valorMinCentavos: null, valorMaxCentavos: valorMax };
  const vazio = termos.length === 0 && excluidos.length === 0 && !uf && valorMax == null;
  let avisos = 0;

  const itens = LICITACOES.map((l) => {
    const resultado = vazio ? { casa: false } : casar(criterio, l);
    if (resultado.casa) { avisos++; }
    const nota = calcularAderencia({
      totalTermos: termos.length,
      termosCasados: termosPresentes(termos, l),
      excluidosCasados: termosPresentes(excluidos, l),
      ufNoPerfil: uf ? uf === l.uf : null,
      modalidadeNoPerfil: null,
    }, l.uf, l.modalidade);
    const faixa = faixaAderencia(nota ? nota.pontuacao : null);

    const item = el('li', resultado.casa ? 'casa' : 'nao-casa');
    const corpo = el('div', 'd-corpo');
    corpo.appendChild(el('h3', null, l.objeto));
    const valor = l.valorCentavos == null ? 'valor não informado' : reais.format(l.valorCentavos / 100);
    corpo.appendChild(el('p', 'd-meta', `${l.orgao}, ${l.uf}. ${l.modalidade}, ${valor}.`));
    const veredito = el('p', 'd-veredito');
    veredito.appendChild(el('span', resultado.casa ? 'selo selo-sim' : 'selo selo-nao', resultado.casa ? 'Gera aviso' : 'Sem aviso'));
    if (resultado.casa) { veredito.appendChild(el('span', 'd-motivo', `Motivo: ${resultado.motivo}`)); }
    corpo.appendChild(veredito);
    item.appendChild(corpo);

    const lado = el('div', 'd-nota');
    if (nota) {
      const num = el('p', 'd-num');
      num.appendChild(el('strong', null, String(nota.pontuacao)));
      num.appendChild(el('span', null, ' de 100'));
      lado.appendChild(num);
      lado.appendChild(el('p', `d-faixa f-${faixa}`, NOME_FAIXA[faixa]));
      const trilho = el('div', 'trilho');
      trilho.setAttribute('aria-hidden', 'true');
      const barra = el('i');
      barra.style.width = `${nota.pontuacao}%`;
      trilho.appendChild(barra);
      lado.appendChild(trilho);
      if (nota.motivos.length) { lado.appendChild(el('p', 'd-porque', nota.motivos.join('; '))); }
    } else {
      lado.appendChild(el('p', 'd-porque', 'Sem nota: informe ao menos um termo.'));
    }
    item.appendChild(lado);
    return item;
  });

  lista.replaceChildren(...itens);
  const partes = [];
  if (termos.length) { partes.push(`termos: ${termos.join(', ')}`); }
  if (excluidos.length) { partes.push(`excluídos: ${excluidos.join(', ')}`); }
  const leitura = partes.length ? ` Lido como ${partes.join('; ')}.` : '';
  resumo.textContent = vazio
    ? 'Escreva um termo ou escolha um filtro para ver os avisos.'
    : `${avisos} de ${LICITACOES.length} licitações gerariam aviso.${leitura}`;
  document.querySelectorAll('.chip').forEach((c) => {
    c.setAttribute('aria-pressed', String(c.getAttribute('data-termos') === campoTermos.value));
  });
}

if (campoTermos && campoUf && campoValor && lista && resumo) {
  campoTermos.addEventListener('input', avaliar);
  campoUf.addEventListener('change', avaliar);
  campoValor.addEventListener('change', avaliar);
  document.querySelectorAll('.chip').forEach((c) => {
    c.addEventListener('click', () => { campoTermos.value = c.getAttribute('data-termos'); avaliar(); });
  });
  avaliar();
}

// Revelar ao rolar
const alvos = document.querySelectorAll('.rev');
if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
  alvos.forEach((a) => { a.classList.add('ver'); });
} else {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ver'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  alvos.forEach((a) => { io.observe(a); });
}
