import { CATEGORIAS_LANCAMENTO } from '../constantes';
import { TODAS } from './animais';
import { mesISO } from './datas';
import { formatarMoeda, paraCentavos } from './moeda';
import { ordenarPorData } from './painel';

// Regras puras das telas do Financeiro: validação, conversão formulário ⇄ documento
// `lancamentos` (spec §7), navegação de mês e filtro da lista.

const dois = (n) => String(n).padStart(2, '0');

function deslocarMes(mes, delta) {
  const [ano, m] = mes.split('-').map(Number);
  const indice = ano * 12 + (m - 1) + delta;
  return `${Math.floor(indice / 12)}-${dois((indice % 12) + 1)}`;
}

export const mesAnterior = (mes) => deslocarMes(mes, -1);
export const mesProximo = (mes) => deslocarMes(mes, 1);

// 103456 → "1.034,56" (sem o "R$ ": o campo de valor já tem o prefixo no rótulo).
export function centavosParaTexto(centavos) {
  return formatarMoeda(centavos).replace('R$ ', '');
}

// Mesmo formato de validacao.js: { campo: mensagem } só com o que falta; {} = tudo certo.
export function validarLancamento({ valor, categoria, data }) {
  const erros = {};
  if (paraCentavos(valor) === null) erros.valor = 'Informe um valor maior que zero.';
  if (!categoria) erros.categoria = 'Escolha a categoria.';
  if (!data) erros.data = 'Informe a data.';
  return erros;
}

// Formulário → documento `lancamentos` (sem uid/datas de controle: o serviço põe).
export function montarLancamento(valores) {
  const valorCentavos = paraCentavos(valores.valor);
  if (valorCentavos === null) {
    throw new Error('Lançamento sem valor válido: valide o formulário antes de salvar.');
  }
  const doc = {
    tipo: valores.tipo,
    categoria: valores.categoria,
    valorCentavos,
    data: valores.data,
    origem: valores.origem || 'geral',
    descricao: String(valores.descricao ?? '').trim(),
  };
  if (valores.refId) doc.refId = valores.refId;
  return doc;
}

// Lançamento salvo (edição) ou `preenchido` (ex.: venda de animal) → valores do formulário.
export function valoresIniciaisLancamento(lancamento, preenchido, hoje) {
  const origem = lancamento ?? preenchido ?? {};
  const centavos = lancamento ? lancamento.valorCentavos : preenchido?.valorCentavos;
  return {
    tipo: origem.tipo ?? 'saida',
    valor: centavos ? centavosParaTexto(centavos) : '',
    categoria: origem.categoria ?? '',
    data: origem.data ?? hoje,
    origem: origem.origem ?? 'geral',
    descricao: origem.descricao ?? '',
    refId: origem.refId ?? '',
  };
}

// Trocar Entrada/Saída troca a lista de categorias; categoria que não existe no novo tipo é limpa.
export function trocarTipo(valores, tipo) {
  const existe = CATEGORIAS_LANCAMENTO[tipo].some((c) => c.valor === valores.categoria);
  return { ...valores, tipo, categoria: existe ? valores.categoria : '' };
}

// Lançamentos de um mês, filtrados por origem (TODAS = sem filtro), mais recentes primeiro.
export function filtrarLancamentos(lancamentos, mes, origem = TODAS) {
  const doMes = lancamentos.filter(
    (l) => l.data && mesISO(l.data) === mes && (origem === TODAS || l.origem === origem),
  );
  return ordenarPorData(doMes, 'data', true);
}
