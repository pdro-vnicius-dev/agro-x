import { useMemo } from 'react';

import useColecao from './useColecao';
import { encontrarProduto } from '../utils/referenciaPreco';
import { dadosGraficoPreco, itemDe, mediasPorPeriodo, pesquisaDe, resumoItem } from '../utils/precos';

const SEM_PRODUTO = { produto: null, resumo: null, dadosGrafico: [], carregando: false, erro: null };

// Referência da pesquisa de preços para um texto (título do anúncio): o produto que casa, o
// resumo (média = teto) e os dados do gráfico. Mesma consulta do DetalhePreco, filtrando só por
// `pesquisa` para o listener não reassinar quando só o item muda; o item é filtrado no app.
export default function useReferenciaPreco(texto, categoria = null) {
  const achado = useMemo(() => encontrarProduto(texto, categoria), [texto, categoria]);
  const pesquisa = achado ? pesquisaDe(achado.pesquisa) : null;
  const item = achado ? itemDe(achado.pesquisa, achado.item) : null;
  const { itens, carregando, erro } = useColecao('precos', {
    publica: true,
    filtros: [['pesquisa', '==', achado?.pesquisa ?? null]],
    ativo: Boolean(achado),
  });

  return useMemo(() => {
    if (!achado || !pesquisa || !item) return SEM_PRODUTO;
    const registros = itens.filter((r) => r.item === achado.item);
    return {
      produto: {
        pesquisa: achado.pesquisa,
        item: achado.item,
        rotulo: item.rotulo,
        unidade: item.unidade,
        rotuloPesquisa: pesquisa.rotulo,
        periodo: pesquisa.periodo,
      },
      resumo: resumoItem(registros, pesquisa.periodo),
      dadosGrafico: dadosGraficoPreco(mediasPorPeriodo(registros, pesquisa.periodo)),
      carregando,
      erro,
    };
  }, [achado, pesquisa, item, itens, carregando, erro]);
}
