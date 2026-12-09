import { PESQUISAS_PRECO } from '../constantes';
import { formatarMoeda } from './moeda';
import { normalizarTexto } from './texto';

// Texto -> palavras: sem acento, só letras e números; plural em "-ões" vira "-ão" ("limoes" -> "limao")
// e palavra com mais de 3 letras perde o "s" final ("mangas" -> "manga"). Vale igual para o título do anúncio e para as frases do catálogo.
export function palavrasDoTexto(texto) {
  return normalizarTexto(texto)
    .replace(/[^a-z0-9]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((p) => {
      if (p.length > 3 && p.endsWith('oes')) return `${p.slice(0, -3)}ao`;
      return p.length > 3 && p.endsWith('s') ? p.slice(0, -1) : p;
    });
}

// A frase casa quando suas palavras aparecem seguidas no texto.
function contem(palavrasTexto, frase) {
  for (let i = 0; i + frase.length <= palavrasTexto.length; i++) {
    if (frase.every((p, k) => palavrasTexto[i + k] === p)) return true;
  }
  return false;
}

// Melhor item de uma pesquisa (rótulo e frases do item valem como frases): a mais longa vence; empate fica com o primeiro do catálogo.
function melhorItem(pesquisa, palavrasTexto) {
  let melhor = null;
  let pontos = 0;
  for (const item of pesquisa.itens) {
    for (const texto of [item.rotulo, ...(item.palavras ?? [])]) {
      const frase = palavrasDoTexto(texto);
      const p = frase.join(' ').length;
      if (p > pontos && contem(palavrasTexto, frase)) {
        melhor = item;
        pontos = p;
      }
    }
  }
  return melhor && { item: melhor, pontos };
}

// Produto da pesquisa de preços que o texto cita: primeiro na pesquisa da categoria, depois em todas.
export function encontrarProduto(texto, categoria = null) {
  const palavrasTexto = palavrasDoTexto(texto);
  if (palavrasTexto.length === 0) return null;
  const daCategoria = PESQUISAS_PRECO.filter((p) => p.valor === categoria);
  for (const lista of [daCategoria, PESQUISAS_PRECO]) {
    let melhor = null;
    for (const pesquisa of lista) {
      const achado = melhorItem(pesquisa, palavrasTexto);
      if (achado && (!melhor || achado.pontos > melhor.pontos)) {
        melhor = { pesquisa: pesquisa.valor, item: achado.item, pontos: achado.pontos };
      }
    }
    if (melhor) return { pesquisa: melhor.pesquisa, item: melhor.item.valor };
  }
  return null;
}

const EQUIVALENCIAS = {
  quilo: 'kg', kilo: 'kg', quilograma: 'kg', kg: 'kg', kgs: 'kg',
  cabeca: 'cabeca', cab: 'cabeca',
  l: 'litro', lt: 'litro', litro: 'litro',
  pe: 'pe', pes: 'pe',
  un: 'unidade', und: 'unidade', unid: 'unidade', unidade: 'unidade',
};

function unidadeCanonica(unidade) {
  const texto = palavrasDoTexto(unidade).join(' ');
  return EQUIVALENCIAS[texto] ?? texto;
}

// Margem sobre a média da pesquisa: sem ela, metade de quem vende a preço justo ficaria acima do teto.
export const MARGEM_TETO_PERCENTUAL = 10;

// Teto = média do período mais recente + margem, arredondado ao centavo (conta inteira, sem 1.1).
export function tetoDaMedia(mediaCentavos) {
  if (mediaCentavos === null || mediaCentavos === undefined) return null;
  return Math.round((mediaCentavos * (100 + MARGEM_TETO_PERCENTUAL)) / 100);
}

// Situação do anúncio frente ao teto. Produto achado fora da categoria do anúncio não ganha selo:
// o casamento é menos certo, e um selo vermelho errado acusa em público um vendedor honesto.
export function situacaoTeto({ precoCentavos, unidade }, { tetoCentavos, unidadeItem, mesmaCategoria = true }) {
  if (!tetoCentavos) return { tipo: 'sem-teto' };
  if (!mesmaCategoria) return { tipo: 'outra-categoria' };
  if (!precoCentavos) return { tipo: 'a-combinar' };
  if (unidade && unidadeCanonica(unidade) !== unidadeCanonica(unidadeItem)) {
    return { tipo: 'unidade-diferente' };
  }
  if (precoCentavos <= tetoCentavos) return { tipo: 'dentro' };
  const percentual = Math.round(((precoCentavos - tetoCentavos) / tetoCentavos) * 1000) / 10;
  // Acima por menos de 0,05% arredondaria para "+0,0%": nesse caso não há selo vermelho.
  if (percentual <= 0) return { tipo: 'dentro' };
  return { tipo: 'acima', percentual };
}

export function textoTeto(tetoCentavos, unidadeItem) {
  return `${formatarMoeda(tetoCentavos)} / ${unidadeItem}`;
}

// Texto do selo; só há selo quando o anúncio é comparável ao teto.
export function textoSituacao(situacao) {
  if (situacao.tipo === 'dentro') return 'Dentro do teto';
  if (situacao.tipo === 'acima') return `Acima do teto · +${situacao.percentual.toFixed(1).replace('.', ',')}%`;
  return null;
}
