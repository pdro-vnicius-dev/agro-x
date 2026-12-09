import { PESQUISAS_PRECO } from '../constantes';
import { deISO, formatarData, mesISO, somarDias } from './datas';
import { paraCentavos } from './moeda';

// Contas da pesquisa de preços (spec 2026-12-07-pesquisa-precos §8): períodos, médias, variação,
// validação e conversão formulário ⇄ documento `precos`. Tudo sobre strings "AAAA-MM-DD", sem fuso.

const MESES_ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MAX_PERIODOS_GRAFICO = 8;

const vazio = (texto) => !String(texto ?? '').trim();
const textoOuNulo = (texto) => String(texto ?? '').trim() || null;

export function pesquisaDe(valor) {
  return PESQUISAS_PRECO.find((p) => p.valor === valor);
}

export function itemDe(pesquisa, item) {
  return pesquisaDe(pesquisa)?.itens.find((i) => i.valor === item);
}

// Semanal → ISO da segunda-feira da semana; mensal → "AAAA-MM".
export function chavePeriodo(dataISO, periodo) {
  if (periodo === 'mensal') return mesISO(dataISO);
  const deslocamento = (deISO(dataISO).getDay() + 6) % 7; // domingo(0) → 6, segunda(1) → 0
  return somarDias(dataISO, -deslocamento);
}

// "2026-11-30" semanal → "30/11"; "2026-12" mensal → "dez/26".
export function rotuloPeriodo(chave, periodo) {
  if (periodo === 'mensal') {
    const [ano, mes] = chave.split('-');
    return `${MESES_ABREV[Number(mes) - 1]}/${ano.slice(2)}`;
  }
  return formatarData(chave).slice(0, 5);
}

// Médias por período, do mais antigo ao mais novo; média arredondada para centavo inteiro.
export function mediasPorPeriodo(registros, periodo) {
  const grupos = new Map();
  for (const r of registros) {
    const chave = chavePeriodo(r.data, periodo);
    const g = grupos.get(chave) ?? { soma: 0, quantidade: 0 };
    g.soma += r.precoCentavos;
    g.quantidade += 1;
    grupos.set(chave, g);
  }
  return [...grupos.keys()].sort().map((chave) => {
    const { soma, quantidade } = grupos.get(chave);
    return {
      chave,
      rotulo: rotuloPeriodo(chave, periodo),
      mediaCentavos: Math.round(soma / quantidade),
      quantidade,
    };
  });
}

// Chave do período imediatamente anterior no calendário. O formato diz o período:
// mensal "AAAA-MM" → mês anterior (o dia 1 menos um dia cai nele, com virada de ano);
// semanal "AAAA-MM-DD" (segunda-feira) → segunda-feira anterior.
function chaveAnterior(chave) {
  if (chave.length === 7) return mesISO(somarDias(`${chave}-01`, -1));
  return somarDias(chave, -7);
}

// → { percentual, rotuloAnterior } | null (spec §8).
// `medias` vem de mediasPorPeriodo: só os períodos que TÊM registro, do mais antigo ao mais novo.
// Compara o atual com o período imediatamente anterior; se ele não tem registro, null: a lista e a
// Feira não mostram rotuloAnterior, então a seta tem de querer dizer sempre "desde a semana/mês passado".
export function variacaoPreco(medias) {
  if (medias.length < 2) return null;
  const atual = medias[medias.length - 1];
  const anterior = medias[medias.length - 2];
  if (anterior.chave !== chaveAnterior(atual.chave) || anterior.mediaCentavos <= 0) return null;
  const bruto = ((atual.mediaCentavos - anterior.mediaCentavos) / anterior.mediaCentavos) * 100;
  // 1 casa antes do limite de "estável" (textoVariacao): o limite vale sobre o número mostrado.
  // `|| 0` troca o zero negativo por 0.
  const percentual = Math.round(bruto * 10) / 10 || 0;
  return { percentual, rotuloAnterior: anterior.rotulo };
}

// null → "sem comparação"; |p| < 1 → "estável"; senão "↑ 5,2%" / "↓ 1,6%".
export function textoVariacao(variacao) {
  if (!variacao) return 'sem comparação';
  const p = variacao.percentual;
  if (Math.abs(p) < 1) return 'estável';
  const numero = Math.abs(p).toFixed(1).replace('.', ',');
  return `${p > 0 ? '↑' : '↓'} ${numero}%`;
}

// Período mais recente com registro + variação, para a lista e o detalhe.
export function resumoItem(registros, periodo) {
  const medias = mediasPorPeriodo(registros, periodo);
  const atual = medias[medias.length - 1];
  if (!atual) return { mediaCentavos: null, rotuloPeriodo: null, quantidade: 0, variacao: null };
  return {
    mediaCentavos: atual.mediaCentavos,
    rotuloPeriodo: atual.rotulo,
    quantidade: atual.quantidade,
    variacao: variacaoPreco(medias),
  };
}

// Últimos 8 períodos, do mais antigo ao mais novo, com o valor em reais.
export function dadosGraficoPreco(medias) {
  return medias
    .slice(-MAX_PERIODOS_GRAFICO)
    .map((m) => ({ rotulo: m.rotulo, valor: m.mediaCentavos / 100 }));
}

// Mesmo formato de validacao.js: { campo: mensagem } só com o que falta; {} = tudo certo.
export function validarPreco({ pesquisa, item, preco, data }, hoje) {
  const erros = {};
  if (!pesquisaDe(pesquisa)) erros.pesquisa = 'Escolha a pesquisa.';
  if (!itemDe(pesquisa, item)) erros.item = 'Escolha o item.';
  if (paraCentavos(preco) === null) erros.preco = 'Informe um preço maior que zero.';
  if (vazio(data)) erros.data = 'Informe a data.';
  else if (data > hoje) erros.data = 'A data não pode ser futura.';
  return erros;
}

// Formulário → documento `precos` (sem uid/datas: o serviço põe). Ao criar, copia a unidade do
// catálogo e o nome do perfil; ao editar só mexe em preço, data e local.
export function montarPreco(valores, { perfil = null, editando = false } = {}) {
  const precoCentavos = paraCentavos(valores.preco);
  if (precoCentavos === null) throw new Error('Preço inválido: valide o formulário antes de salvar.');
  const doc = { precoCentavos, data: valores.data, local: textoOuNulo(valores.local) };
  if (editando) return doc;

  const item = itemDe(valores.pesquisa, valores.item);
  if (!item) throw new Error('Item inválido: valide o formulário antes de salvar.');
  return {
    pesquisa: valores.pesquisa,
    item: valores.item,
    unidade: item.unidade,
    ...doc,
    nomePesquisador: perfil?.nome?.trim() || null,
  };
}

// Registro salvo (ou nada, se é novo) → valores do formulário.
export function valoresIniciaisPreco(registro, { pesquisa = '', item = '', hoje } = {}) {
  const centavos = registro?.precoCentavos;
  return {
    pesquisa: registro?.pesquisa ?? pesquisa,
    item: registro?.item ?? item,
    preco: centavos ? (centavos / 100).toFixed(2).replace('.', ',') : '',
    data: registro?.data ?? hoje,
    local: registro?.local ?? '',
  };
}
