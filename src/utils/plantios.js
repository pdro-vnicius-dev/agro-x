import { TIPOS_ATIVIDADE } from '../constantes';
import { TODAS } from './animais';
import { formatarData } from './datas';
import { parseDecimal } from './numeros';
import { normalizarTexto } from './texto';

// Regras puras das telas da Roça: validação, conversão formulário ⇄ documentos `plantios` e
// `atividades` (spec §7), filtro/ordem da lista, textos e o lançamento pré-preenchido da venda.

// Valor do chip padrão do filtro: planejado + plantado (tudo que ainda não foi colhido).
export const FILTRO_NAO_COLHIDOS = 'nao-colhidos';

// Chips do filtro da lista; os valores de status batem com STATUS_PLANTIO.
export const FILTROS_PLANTIO = [
  { valor: FILTRO_NAO_COLHIDOS, rotulo: 'Não colhidos' },
  { valor: 'planejado', rotulo: 'Planejado' },
  { valor: 'plantado', rotulo: 'Plantado' },
  { valor: 'colhido', rotulo: 'Colhido' },
  { valor: TODAS, rotulo: 'Todos' },
];

// Sugestões de cultura (o texto é livre: outra cultura se digita).
export const CULTURAS_SUGERIDAS = ['Feijão', 'Milho', 'Mandioca', 'Palma', 'Sorgo', 'Melancia'].map(
  (nome) => ({ valor: nome, rotulo: nome }),
);

const vazio = (texto) => !String(texto ?? '').trim();
const textoOuNulo = (texto) => String(texto ?? '').trim() || null;

// Mesmo formato de validacao.js: { campo: mensagem } só com o que falta; {} = tudo certo.
export function validarPlantio({ cultura, areaHa, dataPlantio }) {
  const erros = {};
  if (vazio(cultura)) erros.cultura = 'Informe a cultura.';
  if (!vazio(areaHa)) {
    const area = parseDecimal(String(areaHa));
    if (area === null || area <= 0) erros.areaHa = 'Informe uma área maior que zero (ex.: 1,5).';
  }
  if (!dataPlantio) erros.dataPlantio = 'Informe a data de plantio.';
  return erros;
}

// Formulário → documento `plantios` (sem uid/datas de controle: o serviço põe). Opcionais
// vazios viram null para a edição também apagar o valor antigo.
export function montarPlantio(valores) {
  const cultura = String(valores.cultura ?? '').trim();
  if (!cultura) throw new Error('Plantio sem cultura: valide o formulário antes de salvar.');
  return {
    cultura,
    areaHa: vazio(valores.areaHa) ? null : parseDecimal(String(valores.areaHa)),
    local: textoOuNulo(valores.local),
    dataPlantio: valores.dataPlantio,
    previsaoColheita: valores.previsaoColheita || null,
    status: valores.status,
  };
}

// Documento salvo (ou nada, se é novo) → valores do formulário. `hoje` = data padrão do novo.
export function valoresIniciaisPlantio(plantio, hoje) {
  return {
    cultura: plantio?.cultura ?? '',
    areaHa: plantio?.areaHa == null ? '' : String(plantio.areaHa).replace('.', ','),
    local: plantio?.local ?? '',
    dataPlantio: plantio?.dataPlantio ?? hoje,
    previsaoColheita: plantio?.previsaoColheita ?? null,
    status: plantio?.status ?? 'planejado',
  };
}

export function validarAtividade({ tipo, data }) {
  const erros = {};
  if (!tipo) erros.tipo = 'Escolha o tipo.';
  if (!data) erros.data = 'Informe a data.';
  return erros;
}

export function montarAtividade(valores, plantioId) {
  return {
    plantioId,
    tipo: valores.tipo,
    data: valores.data,
    obs: textoOuNulo(valores.obs),
  };
}

export function valoresIniciaisAtividade(atividade, hoje) {
  return {
    tipo: atividade?.tipo ?? TIPOS_ATIVIDADE[0].valor,
    data: atividade?.data ?? hoje,
    obs: atividade?.obs ?? '',
  };
}

const comparar = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Colheita mais próxima primeiro; sem previsão e colhidos vão para o fim.
function compararPlantios(a, b) {
  return (
    comparar(a.status === 'colhido' ? 1 : 0, b.status === 'colhido' ? 1 : 0) ||
    comparar(a.previsaoColheita ? 0 : 1, b.previsaoColheita ? 0 : 1) ||
    comparar(a.previsaoColheita ?? '', b.previsaoColheita ?? '') ||
    comparar(normalizarTexto(a.cultura), normalizarTexto(b.cultura))
  );
}

// Lista da tela: filtro de status (padrão: não colhidos) e ordem acima. Devolve lista nova.
export function filtrarPlantios(plantios, filtro = FILTRO_NAO_COLHIDOS) {
  return plantios
    .filter((p) => {
      if (filtro === TODAS) return true;
      if (filtro === FILTRO_NAO_COLHIDOS) return p.status !== 'colhido';
      return p.status === filtro;
    })
    .sort(compararPlantios);
}

// 1.5 → "1,5 ha"; sem área → ''.
export function formatarArea(areaHa) {
  if (areaHa == null) return '';
  return `${String(areaHa).replace('.', ',')} ha`;
}

// "Feijão · 1,5 ha · Colheita prevista 10/01/2027" (omite o que falta; colhido não tem previsão).
export function subtituloPlantio(plantio) {
  return [
    plantio.cultura,
    formatarArea(plantio.areaHa),
    plantio.previsaoColheita && plantio.status !== 'colhido'
      ? `Colheita prevista ${formatarData(plantio.previsaoColheita)}`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

// Lançamento de entrada pré-preenchido para "Registrar venda da colheita" (o valor fica
// por conta do usuário).
export function preenchidoVendaColheita(plantio, hoje) {
  return {
    tipo: 'entrada',
    categoria: 'Venda de produção',
    origem: 'roca',
    refId: plantio.id,
    descricao: `Venda de ${plantio.cultura}`,
    data: hoje,
  };
}

